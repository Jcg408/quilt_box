class ImportImageSerializer
  include Rails.application.routes.url_helpers

  def initialize(import_image)
    @import_image = import_image
  end

  def as_json(*_args)
    {
      id: @import_image.id,
      name: @import_image.name,
      description: @import_image.description,
      metadata: @import_image.metadata,
      image_url: image_url,
      created_at: @import_image.created_at,
      updated_at: @import_image.updated_at
    }
  end

  private

  def image_url
    return unless @import_image.image.attached?

    rails_blob_url(@import_image.image, **blob_url_options)
  end

  def blob_url_options
    options = Rails.application.config.action_mailer.default_url_options || {}
    options.slice(:host, :protocol, :port).compact
  end
end
