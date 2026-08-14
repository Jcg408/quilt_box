require 'rails_helper'
require 'base64'

RSpec.describe QuiltDesign, type: :model do
  describe 'validations' do
    it 'is valid with a name' do
      design = QuiltDesign.new(name: 'Sampler Quilt')

      expect(design).to be_valid
    end

    it 'is invalid without a name' do
      design = QuiltDesign.new(name: nil)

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
      design = QuiltDesign.new(name: 'Sampler Quilt')

      expect(design.thumbnail_url).to be_nil
    end

    it 'returns a representation URL when a thumbnail is attached' do
      design = QuiltDesign.create!(name: 'Sampler Quilt')
      png_data = Base64.decode64(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
      )

      design.thumbnail.attach(
        io: StringIO.new(png_data),
        filename: 'thumbnail.png',
        content_type: 'image/png'
      )

      expect(design.thumbnail_url).to be_present
      expect(design.thumbnail_url).to include('example.com')
      expect(design.thumbnail_url).to match(%r{/rails/active_storage/representations/})
    end
  end
end
