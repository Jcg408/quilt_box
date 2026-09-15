require 'rails_helper'

RSpec.describe ImportImage, type: :model do
  describe '#image_url' do
    before do
      Rails.application.config.action_mailer.default_url_options = {
        host: 'example.com',
        port: 3000,
        protocol: 'http'
      }
    end

    it 'returns nil when no image is attached' do
      import_image = ImportImage.new(name: 'Fabric sample')

      expect(import_image.image_url).to be_nil
    end

    it 'accepts a valid large image upload within the backend size limit' do
      import_image = ImportImage.new(name: 'Large fabric sample', user: create_user)
      file_data = Base64.decode64(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
      )

      import_image.image.attach(
        io: StringIO.new(file_data * 100),
        filename: 'large-fabric-sample.png',
        content_type: 'image/png'
      )

      expect(import_image).to be_valid
      import_image.save!
      expect(import_image.image_url).to include('http://example.com')
    end

    it 'rejects uploads beyond the backend size limit' do
      import_image = ImportImage.new(name: 'Oversized fabric sample', user: create_user)

      import_image.image.attach(
        io: StringIO.new('x' * (26 * 1024 * 1024)),
        filename: 'oversized-fabric-sample.png',
        content_type: 'image/png'
      )

      expect(import_image).not_to be_valid
      expect(import_image.errors[:image]).to include('is too large to process in the browser. Please choose a smaller image.')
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
