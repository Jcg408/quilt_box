class CreateQuiltDesigns < ActiveRecord::Migration[8.1]
  def change
    create_table :quilt_designs, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.string :name, null: false
      t.string :status, null: false, default: "In progress"
      t.jsonb :construction, null: false, default: {}
      t.string :quilting, null: false, default: "hand quilted"
      t.string :designed_by
      t.string :created_by
      t.text :notes
      t.jsonb :metadata, null: false, default: {}
      t.uuid :user_id, null: false
      t.timestamps
    end

    add_index :quilt_designs, :user_id
  end
end
