# QuiltBox

## Overview

QuiltBox is a quilting planner and design workspace for creating quilt blocks, arranging board layouts, managing fabric references, and saving quilt ideas in a single app. The product is now live at https://quiltbox.space and is being used as a working design environment rather than just a prototype.

## Current Status

QuiltBox is in active product-development mode with the core editor, gallery, board tools, and repository flows in place. The app currently supports:

- quilt block and board editing with drag, resize, rotate, and fill controls
- saved design gallery workflows and design management
- board-level tools for grid mode, center guides, snap controls, and dimension editing
- repository/folder browsing for reference materials and file organization
- authenticated user flows and Rails-backed persistence
- live deployment at https://quiltbox.space

The current implementation tracking is maintained in:

- [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md)
- [IMPLEMENTATION_ROADMAP_BACKEND.md](IMPLEMENTATION_ROADMAP_BACKEND.md)
- [IMPLEMENTATION_ROADMAP_FRONTEND.md](IMPLEMENTATION_ROADMAP_FRONTEND.md)
- [IMPLEMENTATION_ROADMAP_TESTING.md](IMPLEMENTATION_ROADMAP_TESTING.md)

## Local Development

```bash
npm install
npm run dev
```

### Environment variables

Use a local `.env` file for frontend settings and a Rails `.env` file for backend mailer settings. A template is available at [.env.example](.env.example).

Required production mailer settings for the feedback form:

- `MAILER_FROM_ADDRESS`
- `MAILER_REPLY_TO_ADDRESS`
- `MAILER_TO_ADDRESS`
- `SMTP_ADDRESS`
- `SMTP_PORT`
- `SMTP_USERNAME`
- `SMTP_PASSWORD`
- `SMTP_AUTHENTICATION`
- `SMTP_ENABLE_STARTTLS_AUTO`
- `DEFAULT_URL_HOST`
- `DEFAULT_URL_PROTOCOL`

The production app is deployed at:

https://quiltbox.space

## Testing

```bash
npm run test
```

## Tech Stack

- **Frontend:** React with Vite
- **Canvas/Editor Rendering:** React Konva
- **Styling:** Tailwind utility classes and component CSS
- **State Management:** React state, context, and custom hooks
- **Backend:** Rails API with PostgreSQL persistence and Active Storage

## Current Product Focus

The app is centered on helping quilters:

- design quilt blocks and board layouts visually
- adjust colors, fills, size, offsets, and placement interactively
- manage saved designs and gallery entries
- organize reference files and fabric-related materials
- calculate planning needs and use board-based layout tools
- iterate on design ideas with a quicker, more visual workflow

## Remaining Priorities

The main remaining work is refinement and expansion rather than foundational rebuilds. Current priorities include:

- export workflows for PNG/SVG/PDF outputs
- auto-save and local draft persistence
- deeper validation and save error handling
- advanced layout/export polish and workflow improvements

## Use of AI in the Build

The project is being developed with AI assistance alongside human review and product decision-making.

- **Claude Code** and **Claude Sonnet** are used for reasoning on complex design decisions and implementation planning.
- **Raptor Mini** and **MAI-Code-1.1-Flash** are used for code execution, refactoring, and implementation work in the repository.
- The human user remains the final decision-maker and reviewer.
- AI is used to keep the codebase lean, focused, and aligned with the product goals without making independent product decisions.
