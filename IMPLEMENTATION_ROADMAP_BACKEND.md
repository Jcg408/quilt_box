# QuiltBox Implementation Roadmap — Backend

## Current Status

**Last Updated:** September 9, 2026

This document captures the backend architecture, Rails API, persistence model, and server-side integration for QuiltBox.

### 🎯 Current Backend Capabilities

- ✅ Rails 8 API backend scaffold with PostgreSQL setup
- ✅ `Design` model with JSON columns for `canvas_data`, `settings`, and `metadata`
- ✅ Active Storage support for `thumbnail` and `reference_images`
- ✅ Authenticated user-scoped designs
- ✅ RESTful `Api::V1::DesignsController` with index/show/create/update/destroy
- ✅ Backend persistence and API support for user design templates and thumbnails
- ✅ Multipart form save support for thumbnail and quilt image uploads
- ✅ CORS enabled for Vite dev origins with credentials support
- ✅ Standardized API error handling in `Api::BaseController`
- ✅ Backend-ready import image support via `ImportImage` model and controller
- ✅ Placeholder export endpoints for PNG, SVG, and template generation

### ✅ Backend Completed Features

- `Design` model validation: `name` presence
- `DesignsController` strong params and JSON parsing for `canvas_data`, `settings`, `metadata`
- `DesignPayloadSerializer` validates canvas payloads and shape schema before saving
- `Design` persistence with JSON schema validation and user-scoped storage
- `Design` serialization includes `thumbnail_url` and `reference_image_urls`
- Backend error rescue for `ActiveRecord::RecordNotFound`, `RecordInvalid`, and `ParameterMissing`
- User authentication and session handling for secure design access
- Added server-side password validation rule enforcement for strong sign-up passwords
- Optimized fabric swatch preview delivery through Active Storage variants for frontend fabric image fills while preserving original upload URLs for download
- Added user metadata JSONB storage and exposed user metadata via serialized session/user responses
- Added `/api/v1/user` PATCH endpoint for updating current user metadata
- Updated Quilt Design List/Gallery API support for listing, metadata, and design retrieval in the new gallery workflow
- `railsAPI/config/database.yml` configured to use `dotenv` with `quilt_box` database
- Save/load path for frontend designs with proper persistence and thumbnail association
- ✅ Board design save compatibility for preview-image-only models, including `metadata.board` payloads without legacy `construction` or `canvas_data` requirements
- Added support for board-only design saves that store preview images and board metadata without requiring legacy `construction` or shape-level `canvas_data` payloads
- ✅ Auth latency optimization completed: session/bootstrap timing logs were added and the Render service was adjusted to a warm production setup to eliminate the long first-login delay seen during cold starts
- ✅ Session auth startup was tightened by deduplicating in-flight `/session` bootstrap requests on the frontend and by verifying the Rails auth path stays fast after login

### 🛠 Ready to Build

- QuiltDesign API contract and serializer validation for the new Quilt editor payload
- Board design save contract cleanup to accept preview-image-based models with `metadata.board` and no legacy `construction` requirement
- Export generation service and file streaming endpoints
- Auto-save endpoint / draft persistence strategy
- Improved backend logging and diagnostics for save failures

### ⚙️ Notes

- The backend currently supports persisted design save/load and thumbnail generation.
- Export endpoints are present as placeholders and should be fleshed out after frontend export UI is ready.
