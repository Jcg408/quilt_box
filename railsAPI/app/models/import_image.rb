class ImportImage < ApplicationRecord
  belongs_to :user
  has_one_attached :image

  attribute :metadata, :json, default: {}

  validates :name, presence: true
  validate :image_attached

  private

  def image_attached
    errors.add(:image, "must be attached") unless image.attached?
  end
end
