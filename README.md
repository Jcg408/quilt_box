# QuiltBox

## Purpose

QuiltBox is a prototype web application for generating quilting ideas and planning quilt block designs. The app focuses on the use of canvas-based shape creation, color and size manipulation of saved quilt idea boards. The user will be able to login, create quilt block ideas, create quilt ideas, have a library with fabric choices, block templates, quilt references, etc. 

## Current Status

- Landing page prototype is complete.
- Current work is focused on enhancing the Quilt Board Editor.
- Next steps include improving canvas-based shape creation, path editing, and board persistence.
- See `IMPLEMENTATION_ROADMAP.md` for the current feature roadmap and priorities.

## Tech Stack

- **Frontend:** React with Vite
- **Rendering:** react-konva for vector and canvas-style shape rendering
- **Styling:** Lightweight CSS modules and component styles
- **History / state management:** Local React state, context and custom hooks
- **Backend direction:** Rails is the intended backend for data persistence and API services, though the current prototype is frontend-focused.

## Vision for the Final Application

The final QuiltBox application will let users:

- create and explore quilt block ideas using geometric shapes and lines
- manipulate shape colors, sizes, line widths, and layout through drag-and-drop
- save, edit, and delete quilt idea boards
- work with a fabric library and quilting templates
- export or share quilt designs for planning and production

This application is intended to feel intuitive for quilters and designers, while providing enough structure to support accurate sizing, placement, and visual experimentation.

## Use of AI in the Build

The project is being developed with AI assistance alongside a human-led design and review process.

- **Claude Code** and **Claude Sonnet** are used as expert assistants for reasoning, reviewing design decisions, and generating code guidance.
- **Raptor Mini** is the code execution/authoring assistant used to implement, refactor, and modify actual code in the repository.
- The human user is the architect, reviewer, and final decision maker.
- AI is instructed to follow concrete guidelines, keep solutions minimal, and only generate code when requested.
- AI supports the build by producing code, refactoring existing files, and explaining design tradeoffs, but it does not make product decisions independently.

## Notes

If anything is unclear or you want the README to document a specific workflow, feature, or technical choice in more detail, please let me know.
