# QuiltBox

## Purpose

QuiltBox is a prototype web application for generating quilting ideas and planning quilt block designs. The app focuses on canvas-based shape creation, color and size manipulation, and storing quilt idea boards. Users can login, create quilt block ideas, manage a library of fabric choices and references, and calculate fabric requirements for quilting projects.

## Current Status

- Landing page prototype is complete.
- A library section is available, including a Fabric Calculator for binding, backing, and piece-count estimates.
- Current work is focused on enhancing the Quilt Board Editor and improving the library experience.
- The Quilt Board Editor now includes a scrollable 48"×48" board, grid legend, zoom controls, and a block gallery dropdown in the header.
- Next steps include improving canvas-based shape creation, path editing, board persistence, and user workflows.
- See `IMPLEMENTATION_ROADMAP.md` for the current feature roadmap and priorities.

## Getting Started

```bash
npm install
npm run dev
```

## Testing

```bash
npm test
```

## Tech Stack

- **Frontend:** React with Vite
- **Rendering:** react-konva for vector and canvas-style shape rendering
- **Styling:** utility-first Tailwind-style classes and component CSS
- **State management:** Local React state, context, and custom hooks
- **Backend:** Rails is used for data persistence and API services, supporting the current frontend and future user workflows.

## Vision for the Final Application

The final QuiltBox application will let users:

- create and explore quilt block ideas using geometric shapes and custom shape creation
- manipulate shape colors, sizes, line widths, and layout through drag-and-drop
- save, edit, and delete quilt idea boards
- work with a fabric library and quilting templates
- calculate binding, backing, and piece-count fabric requirements
- export or share quilt designs for planning and production

This application is intended to feel intuitive for quilters and designers, while providing enough structure to support accurate sizing, placement, and visual experimentation.

## Use of AI in the Build

The project is being developed with AI assistance alongside a human-led design and review process.

- **Claude Code** and **Claude Sonnet** are used as expert assistants for reasoning, reviewing design decisions, and generating code guidance.
- **Raptor Mini** is the code execution/authoring assistant used to implement, refactor, and modify actual code in the repository.
- The human user is the architect, reviewer, and final decision maker.
- AI is instructed to follow concrete guidelines, keep solutions minimal, and only generate code when requested.
- AI supports the build by producing code, refactoring existing files, and explaining design tradeoffs, but it does not make product decisions independently.
