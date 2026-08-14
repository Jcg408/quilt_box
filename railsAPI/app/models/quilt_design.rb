class QuiltDesign < ApplicationRecord
  belongs_to :user

  validates :name, :rows, :columns, :cell_size_inches, presence: true
  validates :rows, :columns, numericality: { only_integer: true, greater_than: 0 }
  validates :cell_size_inches, :binding_width_inches, numericality: { greater_than_or_equal_to: 0 }

  def block_design_ids
    layout_matrix.values
                 .select { |cell| cell["type"] == "block" }
                 .map { |cell| cell["block_design_id"] }
                 .uniq
  end
end
