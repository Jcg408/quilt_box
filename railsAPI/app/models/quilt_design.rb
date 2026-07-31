class QuiltDesign < ApplicationRecord
  include Rails.application.routes.url_helpers

  belongs_to :user
  has_one_attached :image

  attribute :construction, :json, default: {}
  attribute :metadata, :json, default: {}

  validates :name, presence: true
  validates :status, presence: true
  validates :quilting, presence: true
  validates :construction, presence: true
  validate :image_attached

  def image_url
    return unless image.attached?

    if image.variable?
      variant = image.variant(resize_to_limit: [800, 600], convert: "webp", saver: { quality: 88, strip: true, smart_subsample: true })
      rails_representation_url(variant.processed, **blob_url_options)
    else
      rails_blob_url(image, **blob_url_options)
    end
  end

  def download_url
    return unless image.attached?

    rails_blob_url(image, disposition: "attachment", **blob_url_options)
  end

  private

  def image_attached
    errors.add(:image, "must be attached") unless image.attached?
  end

  def blob_url_options
    Rails.application.config.action_mailer.default_url_options || {}
  end
end
