class CreateEmailTemplates < ActiveRecord::Migration[8.1]
  def change
    create_table :email_templates, id: :uuid do |t|
      t.string :name, null: false
      t.string :subject, null: false
      t.text :html_content, null: false
      t.text :text_content
      t.boolean :active, default: true, null: false

      t.timestamps
    end

    add_index :email_templates, :name, unique: true
    add_index :email_templates, :active
  end
end
