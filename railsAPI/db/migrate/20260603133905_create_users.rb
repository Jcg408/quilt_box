class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users, id: :uuid do |t|
      t.string :last_name
      t.string :first_name
      t.string :email, null: false
      t.string :password_digest, null: false
      t.jsonb :metadata, null: false, default: {}
      
      t.timestamps
    end
    add_index :users, :email, unique: true
  end
end
