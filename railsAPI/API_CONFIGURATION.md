# API Configuration Summary

## JSON API Behavior - Configured ✓

### 1. Base Controller (`app/controllers/api/base_controller.rb`)

- Inherits from `ActionController::API` (lightweight, no sessions/views)
- Default format: JSON
- Error handling for common exceptions:
  - `RecordNotFound` → 404
  - `RecordInvalid` → 422 with validation errors
  - `ParameterMissing` → 400

### 2. CORS Configuration (`config/initializers/cors.rb`)

- Enabled for React frontend communication
- Allowed origins:
  - `http://localhost:5173` (Vite dev server default)
  - `http://localhost:5174` (alternate port)
  - `http://127.0.0.1:5173`
- Allowed methods: GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD
- Credentials: enabled (for future authentication)
- Exposed headers: Content-Disposition, Content-Type (for file downloads)

### 3. API Security Headers (`config/initializers/api.rb`)

- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block

## Running the Servers

### Rails API Server

```bash
cd railsAPI
rails server -p 3000
```

API will be available at: `http://localhost:3000/api/v1`

### React Frontend (Vite)

```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## Testing the API

### Quick Health Check

```bash
curl http://localhost:3000/up
```

### Test CRUD Endpoints

```bash
# List designs
curl http://localhost:3000/api/v1/designs

# Create a design
curl -X POST http://localhost:3000/api/v1/designs \
  -H "Content-Type: application/json" \
  -d '{
    "design": {
      "name": "Test Block",
      "description": "My first quilt block",
      "canvas_data": {"shapes": []},
      "settings": {"width": 6, "height": 6}
    }
  }'

# Get a specific design
curl http://localhost:3000/api/v1/designs/1

# Update a design
curl -X PATCH http://localhost:3000/api/v1/designs/1 \
  -H "Content-Type: application/json" \
  -d '{
    "design": {
      "name": "Updated Block Name"
    }
  }'

# Delete a design
curl -X DELETE http://localhost:3000/api/v1/designs/1
```

## Next Steps

- [ ] Wire frontend to backend (Step 7)
- [ ] Implement export functionality (Step 6)
- [ ] Add authentication (Future)
- [ ] Add production CORS origins when deploying
