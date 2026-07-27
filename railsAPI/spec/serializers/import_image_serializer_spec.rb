require 'rails_helper'
require 'base64'

RSpec.describe ImportImageSerializer do
  describe '#as_json' do
    before do
      Rails.application.config.action_mailer.default_url_options = {
        host: 'example.com',
        port: 3000,
        protocol: 'http'
      }
    end

    it 'includes a fully qualified image_url when an image is attached' do
      import_image = ImportImage.new(name: 'Fabric sample', metadata: { source: 'library' }, user: create_user)

      png_data = Base64.decode64(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
      )

      import_image.image.attach(
        io: StringIO.new(png_data),
        filename: 'fabric-sample.png',
        content_type: 'image/png'
      )
      import_image.save!

      serialized = ImportImageSerializer.new(import_image).as_json

      expect(serialized[:image_url]).to be_present
      expect(serialized[:image_url]).to include('http://example.com')
      expect(serialized[:image_url]).to match(/rails\/active_storage\/(blobs|representations)/)
      expect(serialized[:download_url]).to be_present
      expect(serialized[:download_url]).to include('rails/active_storage/blobs')
      expect(serialized[:download_url]).to include('disposition=attachment')
    end

    it 'includes the image_url and download_url keys in serialized output for attached images' do
      import_image = ImportImage.new(name: 'Fabric sample', metadata: { source: 'library' }, user: create_user)
      import_image.image.attach(
        io: StringIO.new(Base64.decode64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==')),
        filename: 'fabric-sample.png',
        content_type: 'image/png'
      )
      import_image.save!

      serialized = ImportImageSerializer.new(import_image).as_json

      expect(serialized).to include(:image_url, :download_url)
      expect(serialized[:image_url]).not_to be_nil
      expect(serialized[:download_url]).not_to be_nil
    end

    it 'returns nil image_url when no image is attached' do
      import_image = ImportImage.new(name: 'Fabric sample', user: create_user)
      serialized = ImportImageSerializer.new(import_image).as_json

      expect(serialized[:image_url]).to be_nil
    end
  end

  def create_user
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "test+#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end
end
