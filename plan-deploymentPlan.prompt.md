# Deployment Plan

## Frontend deployment

- Build the React/Vite app from the repo root:
  - `npm install`
  - `npm run build`

- Deploy the static output from `dist/` to a static host:
  - Vercel
  - Netlify
  - Cloudflare Pages
  - S3 + CloudFront

- Set the production API endpoint:
  - `VITE_API_URL=https://your-backend.example.com/api/v1`

- Local preview command:
  - `npm run preview`

## Backend deployment

- Deploy the Rails app from `railsAPI/`

- Install dependencies and prepare production:
  - `cd railsAPI`
  - `bundle install --without development test`
  - `RAILS_ENV=production bundle exec rails db:create db:migrate`

- Start the backend process:
  - `RAILS_ENV=production PORT=3000 bundle exec puma -C config/puma.rb`
  - or
  - `RAILS_ENV=production PORT=3000 bundle exec rails server`

- If using Docker:
  - `cd railsAPI`
  - `docker build -t quilt_box .`
  - `docker run -d -p 80:80 \
    -e RAILS_ENV=production \
    -e RAILS_MASTER_KEY=<master-key> \
    -e DATABASE_URL="postgres://user:pass@host:5432/quilt_box_production" \
    --name quilt_box quilt_box`

## Backend config pointers

- `railsAPI/config/environments/production.rb`
- `railsAPI/config/database.yml`
- `railsAPI/config/storage.yml`
- `railsAPI/config/initializers/cors.rb`

## Frontend config pointers

- `vite.config.js`
- `src/api/designsApi.js`
- `src/api/authApi.js`

## Environment variables

### Frontend
- `VITE_API_URL` → backend base URL, e.g. `https://api.example.com/api/v1`

### Backend
- `RAILS_ENV=production`
- `RAILS_MASTER_KEY`
- `DATABASE_URL`
- `PORT`
- `RAILS_LOG_LEVEL=info` (optional)

## CORS note

- `railsAPI/config/initializers/cors.rb` must allow your frontend origin
- also allow API routes under `/api/*`
- allow Active Storage paths if browser loads thumbnails directly

## Active Storage note

- production currently uses local disk storage
- for a more robust deployment, switch to S3/GCS via `storage.yml` and credentials

## Recommended flow

1. Deploy Rails backend first
2. Confirm API live at `https://your-backend.example.com/api/v1`
3. Deploy React frontend with `VITE_API_URL` pointing to that backend
4. Verify frontend/backend communication

## Optional future single-deploy path

If you want a single combined deploy later:
- build frontend with `npm run build`
- copy `dist/` into `railsAPI/public/`
- serve static files from Rails
- keep API routes under `/api/v1`
- update frontend to use same-origin API calls
