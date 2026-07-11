# QuiltBox Implementation Roadmap — Backend

## Current Status

**Last Updated:** July 10, 2026

This document captures the backend architecture, Rails API, persistence model, and server-side integration for QuiltBox.

### 📋 Next Immediate Backend Steps

1. **Design Management** — Harden backend save validation and error handling
   - Keep the backend `Design` model validation for required `name`
   - Return structured validation errors from API responses
   - Verify frontend save payloads include correctly parsed JSON fields: `canvas_data`, `settings`, and `metadata`
   - Add additional validation for `canvas_data` and `settings` shape integrity if needed

2. **Export Features** — Complete backend export support
   - Implement `DesignExportService` or equivalent
   - Add server-side PNG/SVG export generation and template rendering
   - Wire export endpoints to frontend export UI once available

3. **Alignment Tools** — Backend support for saved alignment state
   - Persist any alignment helper settings in `settings` if necessary
   - Ensure snap-to-grid and alignment preferences are stored with designs

### 🎯 Current Backend Capabilities

- ✅ Rails 8 API backend scaffold with PostgreSQL setup
- ✅ `Design` model with JSON columns for `canvas_data`, `settings`, and `metadata`
- ✅ Active Storage support for `thumbnail` and `reference_images`
- ✅ Authenticated user-scoped designs
- ✅ RESTful `Api::V1::DesignsController` with index/show/create/update/destroy
- ✅ Multipart form save support for thumbnail uploads
- ✅ CORS enabled for Vite dev origins with credentials support
- ✅ Standardized API error handling in `Api::BaseController`
- ✅ Backend-ready import image support via `ImportImage` model and controller
- ✅ Placeholder export endpoints for PNG, SVG, and template generation

### ✅ Backend Completed Features

- `Design` model validation: `name` presence
- `DesignsController` strong params and JSON parsing for `canvas_data`, `settings`, `metadata`
- `Design` serialization includes `thumbnail_url` and `reference_image_urls`
- Backend error rescue for `ActiveRecord::RecordNotFound`, `RecordInvalid`, and `ParameterMissing`
- User authentication and session handling for secure design access
- `railsAPI/config/database.yml` configured to use `dotenv` with `quilt_box` database
- Save/load path for frontend designs with proper persistence and thumbnail association

### 🛠 Ready to Build

- Export generation service and file streaming endpoints
- Validation of design payload structure for saved shapes and settings
- Auto-save endpoint / draft persistence strategy
- Improved backend logging and diagnostics for save failures

### ⚙️ Notes

- The backend currently supports persisted design save/load and thumbnail generation.
- Export endpoints are present as placeholders and should be fleshed out after frontend export UI is ready.
