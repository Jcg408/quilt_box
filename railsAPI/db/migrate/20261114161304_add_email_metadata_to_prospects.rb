class AddEmailMetadataToProspects < ActiveRecord::Migration[8.1]
  def change
    add_column :prospects, :email_metadata, :jsonb, default: { email_sends: [] }, null: false

    add_index :prospects, :email_metadata, using: :gin, opclass: :jsonb_path_ops
  end
end
