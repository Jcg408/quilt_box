# QuiltBox

## Purpose

QuiltBox is a web application for generating quilting ideas and planning quilt block designs. The app focuses on canvas-based shape creation, color and size manipulation, and storing quilt idea boards. Users can login, create quilt block ideas, design quilts, manage a library of fabric choices and references, and calculate fabric requirements for quilting projects. 
It is currently in demo stage and deployed on Vercel with Render db.

## Current Status

- The following files keep track of current status as well as future implementations: 
    - IMPLEMENTATION_ROADMAP.md 
    - IMPLEMENTATION_ROADMAP_BACKEND.md
    - IMPLEMENTATION_ROADMAP_FRONTEND.md
    - IMPLEMENTATION_ROADMAP_TESTING.md
    
## Getting Started

```bash
npm run dev:all for localhost
```
https://quiltbox.space

## Testing

```bash
npm run test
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
- create custom shapes and freedraw applique ideas.
- save, edit, and delete quilt idea boards
- work with a fabric library and quilting templates
- calculate binding, backing, and piece-count fabric requirements
- import and export .pdf and .txt files
- export or share quilt designs for planning and production

This application is intended to feel intuitive for quilters and designers, while providing enough structure to support accurate sizing, placement, and visual experimentation.

## Use of AI in the Build

The project is being developed with AI assistance alongside a human-led design and review process.

- **Claude Code** and **Claude Sonnet** are used as expert assistants for reasoning on complex design decisions, and generating code guidance when needed.
- **Raptor Mini** and **MAI-Code-1.1-Flash** are the code execution/authoring assistants used to implement, refactor, and modify actual code in the repository.
- The human user is the architect, reviewer, and final decision maker.
- AI is instructed to follow concrete guidelines, keep solutions minimal, and only generate code when requested.
- AI supports the build by producing code, refactoring existing files, and explaining design tradeoffs, but it does not make product decisions independently.
