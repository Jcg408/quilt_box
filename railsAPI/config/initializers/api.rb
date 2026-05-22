# API-specific configuration
Rails.application.config.api_only = false # Keep false since we have a full Rails app with potential admin views

# For API controllers, we want to ensure proper JSON handling
Rails.application.config.action_controller.default_protect_from_forgery = false # Will be overridden by ApplicationController for web routes

# Ensure proper JSON parameter parsing
Rails.application.config.action_dispatch.default_headers.merge!({
  "X-Frame-Options" => "SAMEORIGIN",
  "X-Content-Type-Options" => "nosniff",
  "X-XSS-Protection" => "1; mode=block"
})
