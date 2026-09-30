import { useState } from "react";

export function getDefaultMoveTarget(currentFolderId, options, fallbackRootId) {
  return (
    (options || []).find((option) => option.value !== currentFolderId)?.value ??
    fallbackRootId ??
    options?.[0]?.value ??
    ""
  );
}

export function useRepositoryFolderRowActions({
  folder,
  rootFolderId,
  folderOptions = [],
  itemCount = 0,
  handleRenameFolder,
  handleMoveFolder,
  handleDeleteFolder,
  deleteItemEntry,
  handleRenameFile,
  handleMoveFile,
}) {
  const [folderActionType, setFolderActionType] = useState(null);
  const [folderDraftValue, setFolderDraftValue] = useState("");
  const [folderMoveTargetId, setFolderMoveTargetId] = useState("");
  const [fileActionState, setFileActionState] = useState(null);
  const [fileDraftValue, setFileDraftValue] = useState("");
  const [fileMoveTargetId, setFileMoveTargetId] = useState("");

  const folderMoveOptions = (folderOptions || []).filter((option) => option.value !== folder?.id);

  const openFolderAction = (actionType) => {
    setFolderActionType(actionType);

    if (actionType === "rename") {
      setFolderDraftValue(folder.name || "");
    }

    if (actionType === "move") {
      setFolderMoveTargetId(
        getDefaultMoveTarget(folder.id, folderOptions, rootFolderId) ||
          folderMoveOptions[0]?.value ||
          "",
      );
    }
  };

  const closeFolderAction = () => {
    setFolderActionType(null);
    setFolderDraftValue("");
    setFolderMoveTargetId("");
  };

  const submitFolderAction = (actionType) => {
    if (actionType === "rename") {
      handleRenameFolder(folder, folderDraftValue);
    }

    if (actionType === "move") {
      handleMoveFolder(folder, folderMoveTargetId);
    }

    if (actionType === "delete") {
      void handleDeleteFolder(folder);
    }

    closeFolderAction();
  };

  const openFileAction = (item, actionType) => {
    setFileActionState({ itemId: item.id, type: actionType });

    if (actionType === "rename") {
      setFileDraftValue(item.name || "");
    }

    if (actionType === "move") {
      const defaultTarget =
        (folderOptions || []).find((option) => option.value !== item.folder_id)?.value ??
        rootFolderId ??
        folderOptions[0]?.value ??
        "";

      setFileMoveTargetId(defaultTarget);
    }
  };

  const closeFileAction = () => {
    setFileActionState(null);
    setFileDraftValue("");
    setFileMoveTargetId("");
  };

  const submitFileAction = (item, actionType) => {
    if (actionType === "rename") {
      handleRenameFile(item, fileDraftValue);
    }

    if (actionType === "move") {
      handleMoveFile(item, fileMoveTargetId);
    }

    if (actionType === "delete") {
      void deleteItemEntry(item.id);
    }

    closeFileAction();
  };

  return {
    folderActionType,
    folderDraftValue,
    folderMoveTargetId,
    folderMoveOptions,
    fileActionState,
    fileDraftValue,
    fileMoveTargetId,
    setFolderActionType,
    setFolderDraftValue,
    setFolderMoveTargetId,
    setFileActionState,
    setFileDraftValue,
    setFileMoveTargetId,
    openFolderAction,
    closeFolderAction,
    submitFolderAction,
    openFileAction,
    closeFileAction,
    submitFileAction,
    itemCount,
  };
}

export default useRepositoryFolderRowActions;
