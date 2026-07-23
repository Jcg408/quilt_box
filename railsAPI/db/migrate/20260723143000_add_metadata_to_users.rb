class AddMetadataToUsers < ActiveRecord::Migration[7.1]
  def change
    add_column :users, :metadata, :jsonb, default: {}, null: false
  end
end
