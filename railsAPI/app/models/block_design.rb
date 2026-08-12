class BlockDesign < ApplicationRecord
  belongs_to :user, optional: true
  belongs_to :project, optional: true
  belongs_to :template, optional: true

  has_one_attached :thumbnail
  has_many_attached :reference_images

  attribute :canvas_data, :json, default: {}
  attribute :settings, :json, default: {}
  attribute :metadata, :json, default: {}

  validates :name, presence: true

  def thumbnail_url
    return unless thumbnail.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    Rails.application.routes.url_helpers.rails_representation_url(
      thumbnail.variant(resize_to_limit: [ 180, 180 ]).processed,
      host: host_options[:host],
      port: host_options[:port]
    )
  end

  def reference_image_urls
    return [] unless reference_images.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    reference_images.map do |image|
      Rails.application.routes.url_helpers.rails_blob_url(
        image,
        host: host_options[:host],
        port: host_options[:port]
      )
    end
  end

  def thumbnail_download_url
    return unless thumbnail.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    Rails.application.routes.url_helpers.rails_blob_url(
      thumbnail,
      disposition: "attachment",
      host: host_options[:host],
      port: host_options[:port]
    )
  end
end
