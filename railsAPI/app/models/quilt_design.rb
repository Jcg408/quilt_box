class QuiltDesign < ApplicationRecord
  belongs_to :user

  validates :name, :rows, :columns, :cell_size_inches, presence: true
  validates :rows, :columns, numericality: { only_integer: true, greater_than: 0 }
  validates :cell_size_inches, :binding_width_inches, numericality: { greater_than_or_equal_to: 0 }

  def block_design_ids
    Array(layout_matrix["blocks"] || layout_matrix[:blocks]).flat_map do |block|
      next [] unless block.is_a?(Hash)
      block["block_design_id"] || block[:block_design_id]
    end.compact.uniq
  end
end
