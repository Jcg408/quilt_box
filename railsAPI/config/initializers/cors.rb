# Be sure to restart your server when you modify this file.

# Avoid CORS issues when API is called from the frontend app.
# Handle Cross-Origin Resource Sharing (CORS) in order to accept cross-origin AJAX requests.

# Read more: https://github.com/cyu/rack-cors

Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    # Allow requests from the Vite dev server and production frontend.
    frontend_origin = ENV.fetch("FRONTEND_URL", "https://quilt-box-cbxm.vercel.app")
    origins "http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "https://www.quiltbox.space", frontend_origin,

    resource "/api/*",
      headers: :any,
      methods: [ :get, :post, :put, :patch, :delete, :options, :head ],
      credentials: true,
      expose: [ "Content-Disposition", "Content-Type" ]

    resource "/rails/active_storage/blobs/*",
      headers: :any,
      methods: [ :get, :options, :head ],
      credentials: true,
      expose: [ "Content-Disposition", "Content-Type" ]

    resource "/rails/active_storage/representations/*",
      headers: :any,
      methods: [ :get, :options, :head ],
      credentials: true,
      expose: [ "Content-Disposition", "Content-Type" ]

    resource "/rails/active_storage/disk/*",
      headers: :any,
      methods: [ :get, :options, :head ],
      credentials: true,
      expose: [ "Content-Disposition", "Content-Type" ]

    resource "/rails/active_storage/direct_uploads/*",
      headers: :any,
      methods: [ :get, :options, :head ],
      credentials: true,
      expose: [ "Content-Disposition", "Content-Type" ]
  end
end
