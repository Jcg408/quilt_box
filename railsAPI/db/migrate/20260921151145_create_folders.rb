class CreateFolders < ActiveRecord::Migration[8.1]
  def change
    create_table :folders, id: :uuid do |t|
      t.string :name, null: false, default: "Untitled Folder"

      t.references :parent, null: true, foreign_key: { to_table: :folders }, type: :uuid, index: true
      t.references :user, null: false, foreign_key: true, type: :uuid, index: true

      t.timestamps
    end

    add_index :folders, :user_id,
              unique: true,
              where: "parent_id IS NULL",
              name: "index_folders_user_one_root"

    add_index :folders, [:user_id, :parent_id, :name], unique: true,
              name: "index_folders_unique"
  end
end