class CreateCustomShapes < ActiveRecord::Migration[8.1]
  def change
    create_table :custom_shapes, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :name, null: false
      t.string :shape_type, null: false
      t.jsonb :shape_data, null: false, default: {}
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end

    add_index :custom_shapes, [:user_id, :name], unique: true
    add_index :custom_shapes, :shape_type
  end
end
