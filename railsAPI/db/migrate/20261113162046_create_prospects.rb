class CreateProspects < ActiveRecord::Migration[8.1]
  def change
    create_table :prospects, id: :uuid do |t|
      t.string :email, null: false
      t.string :name
      t.integer :status, default: 0, null: false
      t.datetime :invited_at
      t.datetime :opened_at
      t.datetime :clicked_at

      t.timestamps
    end

    add_index :prospects, :email, unique: true
    add_index :prospects, :status
  end
end
