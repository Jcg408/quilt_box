require 'rails_helper'

RSpec.describe Folder, type: :model do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "folder-test-#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end

  it 'requires a name and scopes uniqueness to the user and parent folder' do
    root = Folder.create!(user: user, name: 'Fabric stash')

    expect(root).to be_valid
    duplicate = Folder.new(user: user, parent: nil, name: 'Fabric stash')
    expect(duplicate).not_to be_valid
    expect(duplicate.errors[:name]).to include('name already exists')

    child = Folder.new(user: user, parent: root, name: 'Fabric stash')
    expect(child).to be_valid
  end

  it 'can have nested subfolders and items' do
    root = Folder.create!(user: user, name: 'Root folder')
    child = Folder.create!(user: user, parent: root, name: 'Nested folder')

    item = Item.new(user: user, folder: root, name: 'Sample item')
    item.file.attach(
      io: StringIO.new('sample content'),
      filename: 'sample.txt',
      content_type: 'text/plain'
    )
    item.save!

    expect(root.subfolders).to include(child)
    expect(root.items).to include(item)
  end
end
