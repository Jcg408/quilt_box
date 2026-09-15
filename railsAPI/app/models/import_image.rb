class ImportImage < ApplicationRecord
  MAX_IMAGE_SIZE_BYTES = 25 * 1024 * 1024

  belongs_to :user
  has_one_attached :image

  attribute :metadata, :json, default: {}

  validates :name, presence: true
  validate :image_attached
  validate :image_within_size_limit

  def image_url
    return unless persisted? && image.attached?

    Rails.application.routes.url_helpers.rails_blob_url(
      image,
      **blob_url_options
    )
  end

  def download_url
    return unless persisted? && image.attached?

    Rails.application.routes.url_helpers.rails_blob_url(
      image,
      disposition: "attachment",
      **blob_url_options
    )
  end

  private

  def blob_url_options
    options = Rails.application.config.action_mailer.default_url_options || {}
    options.slice(:host, :protocol, :port).compact
  end

  def image_attached
    errors.add(:image, "must be attached") unless image.attached?
  end

  def image_within_size_limit
    return unless image.attached?
    return unless image.blob.present?

    if image.blob.byte_size > MAX_IMAGE_SIZE_BYTES
      errors.add(:image, "is too large to process in the browser. Please choose a smaller image.")
    end
  end
end
