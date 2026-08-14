class CreateQuiltDesigns < ActiveRecord::Migration[8.1]
  def change
    enable_extension "pgcrypto" unless extension_enabled?("pgcrypto")

    create_table :quilt_designs, id: :uuid do |t|
      t.uuid :user_id, null: false, index: true
      t.string :name, null: false
      t.text :notes
      t.integer :rows, null: false, default: 10
      t.integer :columns, null: false, default: 10
      t.float :cell_size_inches, null: false, default: 12.0
      t.float :binding_width_inches, null: false, default: 0.0
      t.string :binding_fill_type, null: false, default: "color"
      t.jsonb :binding_fill_value, null: false, default: {}
      t.string :background_fill_type, null: false, default: "color"
      t.jsonb :background_fill_value, null: false, default: {}
      t.jsonb :layout_matrix, null: false, default: {cells: [], blocks: []}

      t.timestamps
    end

    add_foreign_key :quilt_designs, :users
  end
end
