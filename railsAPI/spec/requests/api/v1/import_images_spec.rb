require 'rails_helper'
require 'base64'

RSpec.describe 'Api::V1::ImportImages', type: :request do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "test+#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end

  let(:png_data) do
    Base64.decode64(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=='
    )
  end

  def csrf_token
    get '/api/v1/csrf_token'
    expect(response).to have_http_status(:ok)
    JSON.parse(response.body)['csrfToken']
  end

  def auth_user
    token = csrf_token

    post '/api/v1/session', params: { email: user.email, password: 'Password123' }, headers: {
      'X-CSRF-Token' => token
    }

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

      token = csrf_token

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Fabric Sample',
          image: uploaded_file
        }
      }, headers: {
        'X-CSRF-Token' => token
      }, as: :multipart

      expect(response).to have_http_status(:created)

      body = JSON.parse(response.body)
      expect(body['id']).to be_present
      expect(body['name']).to eq('Fabric Sample')
      expect(body['image_url']).to be_present
      expect(body['image_url']).to match(/rails\/active_storage\/(blobs|representations)/)

      expect(ImportImage.count).to eq(1)
      expect(ImportImage.first.user).to eq(user)
    end

    it 'accepts a valid large upload that stays under the backend limit' do
      auth_user

      uploaded_file = Rack::Test::UploadedFile.new(
        StringIO.new(png_data * 100),
        'image/png',
        original_filename: 'large-fabric-sample.png'
      )

      token = csrf_token

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Large Fabric Sample',
          image: uploaded_file
        }
      }, headers: {
        'X-CSRF-Token' => token
      }, as: :multipart

      expect(response).to have_http_status(:created)
      expect(JSON.parse(response.body)['name']).to eq('Large Fabric Sample')
    end

    it 'rejects oversized uploads before persisting the record' do
      auth_user

      uploaded_file = Rack::Test::UploadedFile.new(
        StringIO.new('x' * (26 * 1024 * 1024)),
        'image/png',
        original_filename: 'oversized-fabric-sample.png'
      )

      token = csrf_token

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Oversized Fabric Sample',
          image: uploaded_file
        }
      }, headers: {
        'X-CSRF-Token' => token
      }, as: :multipart

      expect(response).to have_http_status(:unprocessable_entity)
      expect(JSON.parse(response.body)['errors']['image']).to include('is too large to process in the browser. Please choose a smaller image.')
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

      token = csrf_token

      post '/api/v1/import_images', params: {
        import_image: {
          name: 'Fabric Sample',
          image: uploaded_file
        }
      }, headers: {
        'X-CSRF-Token' => token
      }, as: :multipart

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
