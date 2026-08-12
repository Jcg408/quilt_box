class DropCustomShapes < ActiveRecord::Migration[8.1]
  def change
    drop_table :custom_shapes, if_exists: true
  end
end
