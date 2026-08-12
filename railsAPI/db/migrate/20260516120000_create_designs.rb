class CreateBlockDesigns < ActiveRecord::Migration[8.1]
  def change
    enable_extension "pgcrypto" unless extension_enabled?("pgcrypto")

    create_table :block_designs, id: :uuid do |t|
      t.uuid :user_id, null: false, index: true
      t.uuid :project_id, index: true
      t.uuid :template_id, index: true
      t.string :name, null: false
      t.text :description
      t.text :notes
      t.jsonb :canvas_data, null: false, default: {}
      t.jsonb :settings, null: false, default: {}
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end
  end
end
