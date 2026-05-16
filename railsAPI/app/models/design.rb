class Design < ApplicationRecord
  belongs_to :user, optional: true
  belongs_to :project, optional: true
  belongs_to :template, optional: true

  has_one_attached :thumbnail
  has_many_attached :reference_images

  attribute :canvas_data, :json, default: {}
  attribute :settings, :json, default: {}
  attribute :metadata, :json, default: {}

  validates :name, presence: true
end
