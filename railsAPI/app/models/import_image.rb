class ImportImage < ApplicationRecord
  belongs_to :user
  has_one_attached :image

  attribute :metadata, :json, default: {}
end
