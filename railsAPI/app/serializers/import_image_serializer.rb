class ImportImageSerializer
  DISPLAY_WIDTH = 800
  DISPLAY_HEIGHT = 600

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
      download_url: download_url,
      created_at: @import_image.created_at,
      updated_at: @import_image.updated_at
    }
  end

  private

  def image_url
    return unless @import_image.image.attached?

    if @import_image.image.variable?
      variant = @import_image.image.variant(
        resize_to_limit: [DISPLAY_WIDTH, DISPLAY_HEIGHT],
        convert: "webp",
        saver: { quality: 88, strip: true, smart_subsample: true }
      )
      Rails.application.routes.url_helpers.rails_representation_url(variant, **blob_url_options)
    else
      Rails.application.routes.url_helpers.rails_blob_url(@import_image.image, **blob_url_options)
    end
  end

  def download_url
    return unless @import_image.image.attached?

    Rails.application.routes.url_helpers.rails_blob_url(
      @import_image.image,
      disposition: "attachment",
      **blob_url_options
    )
  end

  def blob_url_options
    options = Rails.application.config.action_mailer.default_url_options || {}
    options.slice(:host, :protocol, :port).compact
  end
end
