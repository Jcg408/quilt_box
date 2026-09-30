class FolderSerializer < ActiveModel::Serializer
  attributes :id, :name, :parent_id, :user_id, :created_at, :updated_at, :root

  has_many :subfolders, serializer: FolderSerializer
  has_many :items, serializer: ItemSerializer

  def subfolders
    object.subfolders.order(:name)
  end

  def items
    object.items.order(:name)
  end

  def root
    object.parent_id.nil?
  end
end
