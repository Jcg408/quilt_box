class CreateQuiltDesigns < ActiveRecord::Migration[8.1]
  def change
    create_table :quilt_designs, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.uuid :user_id, null: false, index: true
      t.string :name, null: false
      t.jsonb :construction, null: false, default: {}
      t.jsonb :canvas_data, null: false, default: {}
      t.jsonb :settings, null: false, default: {}
      t.jsonb :board_dimensions, null: false, default: {}
      t.string :designed_by
      t.string :created_by
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end
  end
end
