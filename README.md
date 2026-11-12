# QuiltBox

## Overview

QuiltBox is a digital quilting workspace for designing quilt blocks, arranging board layouts, and managing fabric reference materials. The app is a live product at https://quiltbox.space, providing quilters with an intuitive visual design environment for planning and iterating on quilt patterns.

## Current Status

QuiltBox is in active development with a fully functional core platform:

- **Block & Board Editor**: Drag, resize, rotate, and fill shapes with precise control
- **Fabric Fill System**: Drag fabric patterns to position, flip horizontally/vertically, and adjust placement
- **Design Gallery**: Save, load, and manage quilt designs
- **Reference Materials**: Organize and browse fabric swatches and reference files
- **Board Tools**: Grid mode, center guides, snap controls, and dimension editing
- **User Accounts**: Authenticated workflows with persistent cloud storage

## Tech Stack

- **Frontend**: React with Vite, React Konva for canvas rendering
- **Styling**: Tailwind CSS utility classes
- **State Management**: React hooks and context
- **Backend**: Ruby on Rails API with PostgreSQL
- **Deployment**: Live at https://quiltbox.space

## Product Focus

QuiltBox empowers quilters to:

- Design quilt blocks and board layouts visually and interactively
- Adjust colors, fabric fills, and placement with intuitive controls
- Flip and position fabrics independently from shape transformations
- Organize and reference fabric materials in one workspace
- Save designs and build a personal gallery of quilting ideas
- Iterate quickly with a visual-first design approach

## Local Development

### Quick Start (Recommended)

From the project root, start both frontend and backend concurrently:

```bash
npm install
cd railsAPI && bundle install && cd ..
rails db:create db:migrate
npm run dev:all
```

This starts:
- React frontend on `http://localhost:5173`
- Rails API on `http://localhost:3000`

### Individual Development Servers

**Frontend only** (from project root):
```bash
npm install
npm run dev
```

**Backend only** (from `railsAPI` directory):
```bash
cd railsAPI
bundle install
rails db:create db:migrate
rails s
```

## Testing

```bash
npm test
```

## Deployment

The production app is live at https://quiltbox.space
