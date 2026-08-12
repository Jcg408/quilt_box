class NormalizeDesignModels < ActiveRecord::Migration[8.1]
  def change
    if table_exists?(:designs)
      rename_table :designs, :block_designs
    end

    add_column :block_designs, :notes, :text unless column_exists?(:block_designs, :notes)

    if column_exists?(:block_designs, :user_id)
      change_column_null :block_designs, :user_id, false
    end

    remove_column :quilt_designs, :notes if column_exists?(:quilt_designs, :notes)
    remove_column :quilt_designs, :quilting if column_exists?(:quilt_designs, :quilting)
    remove_column :quilt_designs, :status if column_exists?(:quilt_designs, :status)

    if column_exists?(:quilt_designs, :user_id)
      change_column_null :quilt_designs, :user_id, false
    end
  end
end
