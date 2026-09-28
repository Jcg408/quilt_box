require 'rails_helper'

RSpec.describe Item, type: :model do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "item-test-#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end

  it 'requires a name and a file attachment' do
    item = Item.new(user: user, name: nil)

    expect(item).not_to be_valid
    expect(item.errors[:name]).to include("can't be blank")

    item.name = 'Attachment'
    expect(item).not_to be_valid
    expect(item.errors[:file]).to include("can't be blank")
  end

  it 'accepts an attached file and exposes the filename' do
    item = Item.new(user: user, name: 'Fabric swatch')
    item.file.attach(
      io: StringIO.new('test-data'),
      filename: 'fabric-swatch.txt',
      content_type: 'text/plain'
    )

    expect(item).to be_valid
    expect(item.file.filename.to_s).to eq('fabric-swatch.txt')
  end

  it 'permits only the approved reference import types' do
    %w[image/jpeg image/png application/pdf text/plain application/msword].each do |content_type|
      item = Item.new(user: user, name: "Approved #{content_type}")
      item.file.attach(
        io: StringIO.new('data'),
        filename: "sample.#{content_type.split('/').last}",
        content_type: content_type
      )

      expect(item).to be_valid, "expected #{content_type} to be allowed"
    end
  end

  it 'rejects spreadsheet and other unsupported import types' do
    %w[application/vnd.ms-excel application/vnd.openxmlformats-officedocument.spreadsheetml.sheet image/gif text/csv].each do |content_type|
      item = Item.new(user: user, name: "Rejected #{content_type}")
      item.file.attach(
        io: StringIO.new('data'),
        filename: "sample.#{content_type.split('/').last}",
        content_type: content_type
      )

      expect(item).not_to be_valid, "expected #{content_type} to be rejected"
      expect(item.errors[:file]).to include('must be a JPEG, PNG, PDF, TXT, or DOC file.')
    end
  end
end
