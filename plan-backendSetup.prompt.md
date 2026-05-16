## Plan: Backend persistence + API + export support

TL;DR: Build a Rails persistence layer around a `Design` model backed by PostgreSQL, expose RESTful JSON API endpoints under `/api/v1`, and add export routes for downloadable PNG/SVG/template output. Use Active Storage for binary attachments and `jsonb` columns for canvas data and metadata.

**Steps**

1. Define the persistent data schema.
   - Create a `Design` model to store quilt block designs first, with a schema that can later support full quilt designs and design templates.
   - Use text columns for `name`, `description`, `notes`.
   - Use `jsonb` columns for `canvas_data`, `settings`, and any arbitrary metadata.
   - Use Active Storage attachments for image assets and export files.
   - Reserve `user_id`, `project_id`, and `template_id` foreign keys so the model can expand from a single block design into full-quilt, template, and owned-design workflows.

2. Add persistence support in Rails.
   - Generate `rails active_storage:install` and run migrations.
   - Create a migration for `designs` with the required columns.
   - Add `has_one_attached :thumbnail` and `has_many_attached :reference_images` or `assets` on `Design`.
   - Keep `railsAPI/app/models/application_record.rb` as the ActiveRecord base.

3. Build API controllers and routes.
   - Add `railsAPI/app/controllers/api/v1/designs_controller.rb` with standard CRUD actions: `index`, `show`, `create`, `update`, `destroy`.
   - Add `railsAPI/app/controllers/api/v1/exports_controller.rb` or export actions inside `DesignsController` for `png`, `svg`, and template downloads.
   - Update `railsAPI/config/routes.rb` to define `namespace :api do; namespace :v1 do` and register `resources :designs` plus member export routes.
   - Start with `Design` as the core test resource, but keep route and controller design extensible for future `quilts`, `templates`, `users`, and `projects` resources.

4. Configure JSON API behavior.
   - Update `railsAPI/app/controllers/application_controller.rb` to support JSON rendering and API defaults, or create a separate `Api::BaseController` inheriting from `ActionController::API`.
   - Add strong param handling for nested JSON data in `DesignsController`.
   - If the frontend is served separately, add CORS support via `rack-cors` or Rails middleware.

5. Define data flow and storage patterns.
   - Frontend saves design state as a JSON payload in `canvas_data`.
   - Store user-visible text and metadata directly in the `designs` table.
   - Store generated or uploaded images in Active Storage attachments.
   - Keep server-generated export metadata or template settings in JSON too.

6. Implement export/download support.
   - Add backend API endpoints for downloadable exports:
     - `GET /api/v1/designs/:id/export/png`
     - `GET /api/v1/designs/:id/export/svg`
     - `GET /api/v1/designs/:id/export/template`
   - Use a service object like `DesignExportService` to convert saved design JSON into the requested export format.
   - Support direct download responses with correct `Content-Type` and `Content-Disposition` headers.
   - For print templates, allow backend generation of seam allowance overlays and SVG/PDF templates from stored design data.

7. Wire the frontend to the backend.
   - Create a frontend API client or hooks module for design persistence.
   - Expose functions such as `fetchDesigns`, `fetchDesign`, `saveDesign`, `updateDesign`, `deleteDesign`, and `downloadExport`.
   - Use JSON POST/PUT for saving and optionally upload thumbnails/images via Active Storage direct upload or separate attachment endpoints.
   - Add an offline/local fallback only after the core backend persistence is working.

8. Verify and harden.
   - Test CRUD with `curl` or Postman.
   - Confirm `Design` JSON loads and saves correctly from the React editor.
   - Confirm PNG/SVG/template export downloads return valid files.
   - Verify Active Storage URLs/attachments if reference images are needed.

**Decisions**

- Store the quilt block state as PostgreSQL `jsonb` rather than split shape attributes into many columns.
- Use Active Storage for images/attachments and keep export generation in a service layer.
- Namespace APIs under `/api/v1` to keep future versioning and frontend integration clean.

**Further considerations**

1. Start with design CRUD for the editor test flow, then add `User` authentication, `Project` or `Quilt` ownership, and `Template` resources.
2. Decide whether PNG/SVG export should be generated client-side with direct download, while backend routes focus on template/print export.
3. If the frontend is separate from Rails, enable CORS and consider token-based API access.
4. Make the data model extensible so a `Design` can later be associated with full quilt compositions, collections, or saved templates.
