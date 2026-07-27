class ImportImage < ApplicationRecord
  include Rails.application.routes.url_helpers

  belongs_to :user
  has_one_attached :image

  attribute :metadata, :json, default: {}

  validates :name, presence: true
  validate :image_attached

  def image_url
    return unless image.attached?

    rails_blob_url(image, **blob_url_options)
  end

  def download_url
    return unless image.attached?

    rails_blob_url(image, disposition: "attachment", **blob_url_options)
  end

  private

  def blob_url_options
    Rails.application.config.action_mailer.default_url_options || {}
  end

  def image_attached
    errors.add(:image, "must be attached") unless image.attached?
  end
end
