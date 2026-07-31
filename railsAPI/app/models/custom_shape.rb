class CustomShape < ApplicationRecord
  belongs_to :user

  validates :name, presence: true
  validates :shape_type, presence: true
  validates :shape_data, presence: true
end
