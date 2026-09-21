class CreateFolders < ActiveRecord::Migration[8.1]
  def change
    create_table :folders, id: :uuid do |t|
      t.string :name, null: false, default: "Untitled Folder"
      t.references :parent, null: true, foreign_key: { to_table: :folders }, type: :uuid, index: true
      t.references :user, null: true, foreign_key: true, type: :uuid

      t.timestamps
    end
  end
end
