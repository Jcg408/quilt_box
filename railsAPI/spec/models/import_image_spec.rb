require 'rails_helper'

RSpec.describe ImportImage, type: :model do
  describe '#image_url' do
    before do
      Rails.application.config.action_mailer.default_url_options = {
        host: 'example.com',
        port: 3000
      }
    end

    it 'returns nil when no image is attached' do
      import_image = ImportImage.new(name: 'Fabric sample')

      expect(import_image.image_url).to be_nil
    end
  end
end
