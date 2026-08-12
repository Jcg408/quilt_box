class RenameDesignsToBlockDesignsAndCleanupQuiltDesigns < ActiveRecord::Migration[8.1]
  def change
    if table_exists?(:designs)
      rename_table :designs, :block_designs
    end

    if table_exists?(:block_designs) && column_exists?(:block_designs, :user_id)
      change_column_null :block_designs, :user_id, false
    end

    if table_exists?(:quilt_designs)
      remove_column :quilt_designs, :notes if column_exists?(:quilt_designs, :notes)
      remove_column :quilt_designs, :quilting if column_exists?(:quilt_designs, :quilting)
      remove_column :quilt_designs, :status if column_exists?(:quilt_designs, :status)
      change_column_null :quilt_designs, :user_id, false if column_exists?(:quilt_designs, :user_id)
    end
  end
end
