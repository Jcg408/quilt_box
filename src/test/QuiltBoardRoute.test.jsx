import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import QuiltBoardEditor from "../components/editor/QuiltBoardEditor.jsx";

describe("Quilt Board route", () => {
  it("renders the Quilt Board Editor at /quilt-board", () => {
    render(
      <MemoryRouter initialEntries={["/quilt-board"]}>
        <Routes>
          <Route path="/quilt-board" element={<QuiltBoardEditor />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Quilt Board Editor")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Design a quilt layout using finished blocks and board dimensions.",
      ),
    ).toBeInTheDocument();
  });
});
