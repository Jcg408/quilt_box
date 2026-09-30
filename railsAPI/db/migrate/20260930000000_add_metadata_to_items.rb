class AddMetadataToItems < ActiveRecord::Migration[8.0]
  def change
    add_column :items, :metadata, :jsonb, null: false, default: {}
  end
end
