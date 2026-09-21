require 'rails_helper'

RSpec.describe Item, type: :model do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "item-model-#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end

  it 'requires a file attachment before it is valid' do
    item = Item.new(user: user, name: 'Missing file')

    expect(item).not_to be_valid
    expect(item.errors[:file]).to include("can't be blank")
  end

  it 'accepts an attached image file for a generic item record' do
    item = Item.new(user: user, name: 'Large fabric sample')
    item.file.attach(
      io: StringIO.new('fake-image-data'),
      filename: 'large-fabric-sample.png',
      content_type: 'image/png'
    )

    expect(item).to be_valid
    expect(item.file.content_type).to eq('image/png')
  end
end
