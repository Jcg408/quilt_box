require 'rails_helper'

RSpec.describe 'Api::V1::CustomShapes', type: :request do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "test+#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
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

  describe 'GET /api/v1/custom_shapes' do
    it 'returns an empty list when no custom shapes exist' do
      auth_user
      get '/api/v1/custom_shapes'

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)).to eq([])
    end
  end

  describe 'POST /api/v1/custom_shapes' do
    it 'creates a custom shape' do
      auth_user

      token = csrf_token
      post '/api/v1/custom_shapes', params: {
        custom_shape: {
          name: 'My Shape',
          shape_type: 'rectangle',
          shape_data: {
            type: 'rectangle',
            width: 100,
            height: 50,
            fillType: 'color',
            fill: '#ffffff',
            stroke: '#000000',
            strokeWidth: 2
          }
        }
      }, headers: {
        'X-CSRF-Token' => token,
        'Content-Type' => 'application/json'
      }, as: :json

      expect(response).to have_http_status(:created)

      body = JSON.parse(response.body)
      expect(body['id']).to be_present
      expect(body['name']).to eq('My Shape')
      expect(body['shape_type']).to eq('rectangle')
      expect(body['shape_data']['width']).to eq(100)
      expect(body['shape_data']['height']).to eq(50)
      expect(user.custom_shapes.count).to eq(1)
    end
  end

  describe 'DELETE /api/v1/custom_shapes/:id' do
    it 'deletes a user-owned custom shape' do
      auth_user

      custom_shape = user.custom_shapes.create!(
        name: 'Owned Shape',
        shape_type: 'circle',
        shape_data: { radius: 25, fillType: 'color', fill: '#ffffff' }
      )

      token = csrf_token
      delete "/api/v1/custom_shapes/#{custom_shape.id}", headers: {
        'X-CSRF-Token' => token
      }

      expect(response).to have_http_status(:no_content)
      expect(user.custom_shapes.reload).to be_empty
    end
  end
end
