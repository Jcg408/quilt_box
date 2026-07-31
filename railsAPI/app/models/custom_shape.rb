class CustomShape < ApplicationRecord
  belongs_to :user

  validates :name, presence: true, uniqueness: { scope: :user_id, case_sensitive: false, message: "has already been taken" }
  validates :shape_type, presence: true
  validates :shape_data, presence: true
end
