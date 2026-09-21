class DropImportImages < ActiveRecord::Migration[8.1]
  def up
    drop_table :import_images, if_exists: true
  end

  def down
    create_table :import_images, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.uuid :user_id, index: true
      t.string :name
      t.text :description
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end
  end
end
