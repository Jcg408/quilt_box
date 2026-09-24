class Folder < ApplicationRecord
  belongs_to :parent, class_name: 'Folder', optional: true
  belongs_to :user

  has_many :subfolders, class_name: 'Folder', foreign_key: 'parent_id', dependent: :restrict_with_exception
  has_many :items, dependent: :destroy

  validates :name, uniqueness: {scope: [:user_id, :parent_id], message: "Name already exists"}
  validates :parent_id, uniqueness: { scope: :user_id, message: "User can only have one root folder" }, if: -> { parent_id.nil? }
  validates :user_id, presence: { message: "is required for root folder" }, if: -> { parent_id.nil? }

  
  before_destroy :prevent_root_delete

  def root?
    parent_id.nil?
  end

  private

  def prevent_root_delete
    return unless root?
    errors.add(:base, "The root folder cannot be deleted")
    throw(:abort)
  end
end
