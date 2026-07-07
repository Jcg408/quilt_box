class CreateImportImages < ActiveRecord::Migration[8.1]
  def change
    create_table :import_images, id: :uuid do |t|
      t.uuid :user_id, index: true
      t.string :name
      t.text :description
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end
  end
end
