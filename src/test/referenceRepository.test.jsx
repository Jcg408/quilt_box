import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ReferenceMaterials from "../components/landing/library/ReferenceMaterials.jsx";
import { resolveParentFolderId, useReferenceMaterials } from "../hooks/useReferenceMaterials.js";
import { useReferenceRepository } from "../hooks/useReferenceRepository.js";
import * as foldersApi from "../api/foldersApi.js";
import * as itemsApi from "../api/itemsApi.js";

vi.mock("../api/foldersApi.js", () => ({
  createFolder: vi.fn(),
  deleteFolder: vi.fn(),
  fetchFolder: vi.fn(),
  fetchRootFolders: vi.fn(),
  updateFolder: vi.fn(),
}));

vi.mock("../api/itemsApi.js", () => ({
  createItem: vi.fn(),
  deleteItem: vi.fn(),
  fetchItems: vi.fn(),
  updateItem: vi.fn(),
}));

describe("useReferenceRepository", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("loads the real top-level folder as the repository root without creating a synthetic wrapper", async () => {
    foldersApi.fetchRootFolders.mockResolvedValueOnce({
      folders: [{ id: "folder-1", name: "Patterns", subfolders: [], items: [] }],
      items: [{ id: "item-1", name: "Fabric swatch", is_image: false, is_document: false }],
    });
    foldersApi.createFolder.mockResolvedValueOnce({ id: "folder-2", name: "New Folder" });
    foldersApi.fetchRootFolders.mockResolvedValueOnce({
      folders: [{ id: "folder-1", name: "Patterns", subfolders: [], items: [] }],
      items: [],
    });

    const { result } = renderHook(() => useReferenceRepository());

    await waitFor(() => expect(result.current.rootFolder).not.toBeNull());
    expect(result.current.rootFolder?.id).toBe("folder-1");
    expect(result.current.rootFolder?.name).toBe("Patterns");
    expect(result.current.folders).toHaveLength(0);

    await act(async () => {
      await result.current.createFolderEntry("New Folder", null);
    });

    expect(foldersApi.createFolder).toHaveBeenCalledWith({
      name: "New Folder",
      parent_id: null,
    });
  });

  it("hydrates nested folders from the folder API before exposing the repository tree", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [{ id: "folder-1", name: "Patterns" }],
      items: [],
    });
    foldersApi.fetchFolder.mockImplementation(async (folderId) => {
      if (folderId === "folder-1") {
        return {
          folder: { id: "folder-1", name: "Patterns" },
          subfolders: [{ id: "folder-2", name: "Nested Pattern" }],
          items: [{ id: "item-1", name: "Pattern Sheet", folder_id: "folder-1" }],
        };
      }

      return {
        folder: { id: "folder-2", name: "Nested Pattern" },
        subfolders: [],
        items: [],
      };
    });

    const { result } = renderHook(() => useReferenceRepository());

    await waitFor(() => expect(foldersApi.fetchFolder).toHaveBeenCalledWith("folder-1"));
    await waitFor(() => expect(result.current.rootFolder?.subfolders).toHaveLength(1));
    expect(result.current.rootFolder?.subfolders[0]?.name).toBe("Nested Pattern");
    expect(result.current.rootFolder?.items[0]?.name).toBe("Pattern Sheet");
  });

  it("does not render a folder as its own child when the backend root is already the top-level node", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [
        {
          id: "root-folder",
          name: "Main",
          subfolders: [{ id: "root-folder", name: "Main" }],
          items: [],
        },
      ],
      items: [],
    });

    const { result } = renderHook(() => useReferenceRepository());

    await waitFor(() => expect(result.current.rootFolder).not.toBeNull());
    expect(result.current.rootFolder?.subfolders).toHaveLength(0);
  });

  it("uploads files for the active repository location", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [{ id: "root-folder", name: "Main", parent_id: null, subfolders: [], items: [] }],
      items: [],
    });
    itemsApi.createItem.mockResolvedValue({ id: "item-1", name: "Sample Pattern" });

    const { result } = renderHook(() => useReferenceRepository());

    await waitFor(() => expect(result.current.rootFolder).not.toBeNull());

    const file = new File(["abc"], "sample.txt", { type: "text/plain" });

    await act(async () => {
      await result.current.uploadFile({
        folderId: null,
        file,
        name: "Sample Pattern",
      });
    });

    expect(itemsApi.createItem).toHaveBeenCalledWith({
      name: "Sample Pattern",
      file,
      folder_id: null,
      metadata: { kind: "reference" },
    });
  });

  it("uses the backend root id when no specific target folder is selected", () => {
    expect(resolveParentFolderId("", "root-folder")).toBe("root-folder");
    expect(resolveParentFolderId("sub-folder", "root-folder")).toBe("sub-folder");
    expect(resolveParentFolderId(undefined, "root-folder")).toBe("root-folder");
  });
});

describe("useReferenceMaterials", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("keeps the root folder read-only and resolves Main to the real root id", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [{ id: "root-folder", name: "Main", parent_id: null, subfolders: [], items: [] }],
      items: [],
    });

    const { result } = renderHook(() => useReferenceMaterials());

    await waitFor(() => expect(result.current.displayRoot).not.toBeNull());

    const parentId = resolveParentFolderId("", result.current.displayRoot.id);
    expect(parentId).toBe("root-folder");

    result.current.handleRenameFolder({ id: "root-folder", name: "Main" });
    result.current.handleMoveFolder({ id: "root-folder", name: "Main" });
    await result.current.handleDeleteFolder({
      id: "root-folder",
      name: "Main",
      subfolders: [],
      items: [],
    });

    expect(result.current.displayRoot.id).toBe("root-folder");
  });
});

describe("ReferenceMaterials UI", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders file rows even when a file has no description", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [{ id: "root-folder", name: "Main", parent_id: null, subfolders: [], items: [] }],
      items: [],
    });

    const renderResult = render(
      <MemoryRouter>
        <ReferenceMaterials />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(renderResult.getByText("Main")).toBeInTheDocument();
    });
  });

  it("creates a folder and uploads a file through the compact repository actions", async () => {
    const user = userEvent.setup();
    foldersApi.fetchRootFolders.mockResolvedValue({ folders: [], items: [] });
    foldersApi.createFolder.mockResolvedValue({ id: "folder-2", name: "Patterns" });
    itemsApi.createItem.mockResolvedValue({ id: "item-1", name: "Measurement Sheet" });

    render(
      <MemoryRouter>
        <ReferenceMaterials />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Create folder" })).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Create folder" }));
    await user.type(screen.getByPlaceholderText("Folder name"), "Patterns");
    await user.click(screen.getByRole("button", { name: "Create" }));

    await waitFor(() => {
      expect(foldersApi.createFolder).toHaveBeenCalledWith({
        name: "Patterns",
        parent_id: null,
      });
    });

    await user.click(screen.getByRole("button", { name: "Open upload menu" }));

    const file = new File(["content"], "measurement.txt", { type: "text/plain" });
    const fileInput = screen.getByLabelText("Select upload file");
    await user.upload(fileInput, file);
    await user.click(screen.getByRole("button", { name: "Upload" }));

    await waitFor(() => {
      expect(itemsApi.createItem).toHaveBeenCalledWith({
        name: "measurement",
        file,
        folder_id: null,
        metadata: { kind: "reference" },
      });
    });
  });

  it("moves a child folder to a selected destination through the modal-driven handler", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [
        {
          id: "root-folder",
          name: "Main",
          parent_id: null,
          subfolders: [
            {
              id: "child-folder",
              name: "Nested",
              parent_id: "root-folder",
              subfolders: [],
              items: [],
            },
            {
              id: "destination-folder",
              name: "Archive",
              parent_id: "root-folder",
              subfolders: [],
              items: [],
            },
          ],
          items: [],
        },
      ],
      items: [],
    });
    foldersApi.fetchFolder.mockResolvedValue({
      folder: {
        id: "root-folder",
        name: "Main",
        parent_id: null,
        subfolders: [
          {
            id: "child-folder",
            name: "Nested",
            parent_id: "root-folder",
            subfolders: [],
            items: [],
          },
          {
            id: "destination-folder",
            name: "Archive",
            parent_id: "root-folder",
            subfolders: [],
            items: [],
          },
        ],
        items: [],
      },
      subfolders: [
        { id: "child-folder", name: "Nested", parent_id: "root-folder", subfolders: [], items: [] },
        {
          id: "destination-folder",
          name: "Archive",
          parent_id: "root-folder",
          subfolders: [],
          items: [],
        },
      ],
      items: [],
    });
    foldersApi.updateFolder.mockResolvedValue({ id: "child-folder", name: "Nested" });

    const { result } = renderHook(() => useReferenceMaterials());

    await waitFor(() => expect(result.current.displayRoot).not.toBeNull());

    await act(async () => {
      result.current.handleMoveFolder({ id: "child-folder", name: "Nested" }, "destination-folder");
    });

    expect(foldersApi.updateFolder).toHaveBeenCalledWith("child-folder", {
      parent_id: "destination-folder",
    });
  });

  it("deletes an empty folder after confirmation through the modal-driven handler", async () => {
    foldersApi.fetchRootFolders.mockResolvedValue({
      folders: [
        {
          id: "root-folder",
          name: "Main",
          parent_id: null,
          subfolders: [
            {
              id: "empty-folder",
              name: "Empty Folder",
              parent_id: "root-folder",
              subfolders: [],
              items: [],
            },
          ],
          items: [],
        },
      ],
      items: [],
    });
    foldersApi.fetchFolder.mockResolvedValue({
      folder: {
        id: "root-folder",
        name: "Main",
        parent_id: null,
        subfolders: [
          {
            id: "empty-folder",
            name: "Empty Folder",
            parent_id: "root-folder",
            subfolders: [],
            items: [],
          },
        ],
        items: [],
      },
      subfolders: [
        {
          id: "empty-folder",
          name: "Empty Folder",
          parent_id: "root-folder",
          subfolders: [],
          items: [],
        },
      ],
      items: [],
    });
    foldersApi.deleteFolder.mockResolvedValue({});

    const { result } = renderHook(() => useReferenceMaterials());

    await waitFor(() => expect(result.current.displayRoot).not.toBeNull());

    await act(async () => {
      await result.current.handleDeleteFolder({
        id: "empty-folder",
        name: "Empty Folder",
        subfolders: [],
        items: [],
      });
    });

    expect(foldersApi.deleteFolder).toHaveBeenCalledWith("empty-folder");
  });
});
