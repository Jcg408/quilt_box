class CreateItems < ActiveRecord::Migration[8.1]
  def change
    create_table :items, id: :uuid do |t|
      t.string :name, null: false, default: "Untitled Item"
      t.string :description, null: true
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.references :folder, null: true, foreign_key: true, type: :uuid

      t.timestamps
    end
  end
end
