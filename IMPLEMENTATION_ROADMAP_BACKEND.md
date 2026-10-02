# QuiltBox Implementation Roadmap — Backend

## Current Status

**Last Updated:** October 2, 2026

This document captures the current backend architecture, Rails API state, persistence model, and server-side integration for QuiltBox.

### 🎯 Current Backend Capabilities

- ✅ Rails 8 API backend scaffold with PostgreSQL configuration
- ✅ `Design` model with JSON columns for `canvas_data`, `settings`, and `metadata`
- ✅ Active Storage for thumbnails and import/reference images
- ✅ Authenticated user-scoped design and session flows
- ✅ RESTful `Api::V1::DesignsController` with index/show/create/update/destroy support
- ✅ Multipart form saves for thumbnails and quilt images
- ✅ CORS and credential handling for the Vite frontend
- ✅ Standardized API error handling via `Api::BaseController`
- ✅ Backend support for import image upload and listing
- ✅ Quilt design list/gallery API support and metadata delivery
- ✅ Board-only save compatibility for preview-image models using `metadata.board` without legacy `construction` / `canvas_data` requirements

### ✅ Backend Completed Features

- `Design` model validation with required `name`
- `DesignsController` strong params and JSON parsing for `canvas_data`, `settings`, and `metadata`
- `DesignPayloadSerializer` validation for canvas payloads and shape schema
- User-scoped design persistence with solid save/load flow and thumbnail association
- API serialization includes thumbnails and reference image URLs
- Backend error rescue for `ActiveRecord::RecordNotFound`, `RecordInvalid`, and `ParameterMissing`
- User authentication and session handling for secure design access
- Strong password validation on sign-up
- Fabric swatch preview optimization through Active Storage variants while retaining original URLs for download
- User metadata JSONB storage and current-user PATCH support
- Quilt design list/gallery API support for metadata and retrieval
- Backend warm-start and auth startup latency work, including frontend dedupe for session bootstrap requests
- Board-only save support for preview-image design payloads and metadata-only board save contracts

### 🟡 Remaining Backend Priorities

- Full export generation service and streaming endpoints for PNG/SVG/PDF outputs
- Auto-save or draft persistence strategy for in-progress editing
- Improved backend logging and diagnostics around save failures and validation issues
- Expanded serializer validation for Quilt editor payloads and layout contracts as features evolve

### ⚙️ Notes

- The backend is no longer blocked on the earlier board save contract cleanup; that has already been implemented and validated.
- The remaining backend work is concentrated on export, persistence enhancements, and ongoing validation hardening rather than basic design storage.
- The recent fill workflow fixes are frontend-only state and UX adjustments; no backend API or persistence schema changes were required for the color/fabric clear and override behavior.
