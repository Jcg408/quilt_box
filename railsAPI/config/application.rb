require_relative "boot"

require "rails/all"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module RailsApi
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 8.1

    # Ensure session cookies are configured for both dev and production.
    config.session_store :cookie_store,
      key: "_quilt_box_session",
      domain: Rails.env.production? ? ".quiltbox.space" : :all,
      same_site: :lax,
      secure: Rails.env.production?,
      httponly: true

    config.middleware.use ActionDispatch::Cookies

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

    config.generators do |generator|
      generator.orm :active_record, primary_key_type: :uuid
    end

    # Configure Action Mailer preview paths for RSpec structure
    config.action_mailer.preview_paths = [Rails.root.join('spec/mailers/previews')]


    # Configuration for the application, engines, and railties goes here.
    #
    # These settings can be overridden in specific environments using the files
    # in config/environments, which are processed later.
    #
    # config.time_zone = "Central Time (US & Canada)"
    # config.eager_load_paths << Rails.root.join("extras")
  end
end
