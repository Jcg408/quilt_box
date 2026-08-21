require 'rails_helper'
require 'base64'

RSpec.describe BlockDesign, type: :model do
  let(:user) {Fabricate(:user)}
  describe 'validations' do
    it 'is valid with a name and user' do
      design = BlockDesign.new(name: 'Sampler Quilt', user: user)

      expect(design).to be_valid
    end

    it 'is invalid without a name' do
      design = BlockDesign.new(name: nil)

      expect(design).not_to be_valid
      expect(design.errors[:name]).to include("can't be blank")
    end
  end

  describe '#thumbnail_url' do
    before do
      Rails.application.config.action_mailer.default_url_options = {
        host: 'example.com',
        port: 3000
      }
    end

    it 'returns nil when no thumbnail is attached' do
      design = BlockDesign.new(name: 'Sampler Quilt', user: user)

      expect(design.thumbnail_url).to be_nil
    end

    it 'returns a representation URL when a thumbnail is attached' do
      design = BlockDesign.create!(name: 'Sampler Quilt', user: user)
      png_data = Base64.decode64(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
      )

      design.thumbnail.attach(
        io: StringIO.new(png_data),
        filename: 'thumbnail.png',
        content_type: 'image/png'
      )

      url = design.thumbnail_url

      expect(url).to be_present
      expect(url).to include('example.com')
      expect(url).to match(%r{/rails/active_storage/representations/})
    end
  end
end
