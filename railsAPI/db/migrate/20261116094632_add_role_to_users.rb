class AddRoleToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :role, :integer, default: 0

    User.reset_column_information
    User.update_all(role: 0)
  end
end
