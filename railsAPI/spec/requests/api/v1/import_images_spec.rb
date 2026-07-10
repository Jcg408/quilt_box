require 'rails_helper'
require 'base64'

RSpec.describe 'Api::V1::ImportImages', type: :request do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "test+#{SecureRandom.hex(4)}@example.com",
      password: 'password',
      password_confirmation: 'password'
    )
  end

  let(:png_data) do
    Base64.decode64(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
    )
  end

  def auth_user
    post '/api/v1/session', params: { email: user.email, password: 'password' }
    expect(response).to have_http_status(:ok)
  end

  describe 'POST /api/v1/import_images' do
    it 'creates an import image and returns image_url' do
      auth_user

      uploaded_file = Rack::Test::UploadedFile.new(
        StringIO.new(png_data),
        'image/png',
        original_filename: 'fabric-sample.png'
      )

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Fabric Sample',
          image: uploaded_file
        }
      }

      expect(response).to have_http_status(:created)

      body = JSON.parse(response.body)
      expect(body['id']).to be_present
      expect(body['name']).to eq('Fabric Sample')
      expect(body['image_url']).to be_present
      expect(body['image_url']).to include('rails/active_storage/blobs')

      expect(ImportImage.count).to eq(1)
      expect(ImportImage.first.user).to eq(user)
    end
  end

  describe 'GET /api/v1/import_images' do
    it 'returns a list of import images including image_url' do
      auth_user

      uploaded_file = Rack::Test::UploadedFile.new(
        StringIO.new(png_data),
        'image/png',
        original_filename: 'fabric-sample.png'
      )

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Fabric Sample',
          image: uploaded_file
        }
      }

      get '/api/v1/import_images'

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)
      expect(body).to be_an(Array)
      expect(body.size).to eq(1)
      expect(body.first['name']).to eq('Fabric Sample')
      expect(body.first['image_url']).to be_present
    end
  end
end
