class Folder < ApplicationRecord
  belongs_to :parent, class_name: 'Folder', optional: true
  belongs_to :user

  has_many :subfolders, class_name: 'Folder', foreign_key: 'parent_id', dependent: :destroy
  has_many :items, dependent: :destroy

  validates :name, presence: true 
  validates :name, uniqueness: { scope: [:user_id, :parent_id], message: "name already exists"}
end
