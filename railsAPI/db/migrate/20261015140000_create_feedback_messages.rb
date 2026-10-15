class CreateFeedbackMessages < ActiveRecord::Migration[8.1]
  def change
    create_table :feedback_messages, id: :uuid do |t|
      t.string :name
      t.string :email
      t.string :quilting_experience
      t.text :favorite_feature
      t.text :pain_point
      t.jsonb :most_valuable_features, default: [], null: false
      t.string :price_interest
      t.string :company_name
      t.string :ip_address
      t.string :mail_status, default: "pending", null: false

      t.timestamps
    end

    add_index :feedback_messages, :email
    add_index :feedback_messages, :created_at
    add_index :feedback_messages, :mail_status
  end
end
