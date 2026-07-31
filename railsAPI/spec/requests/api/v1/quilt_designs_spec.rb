require 'rails_helper'
require 'base64'

RSpec.describe 'Api::V1::QuiltDesigns', type: :request do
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

  describe 'POST /api/v1/quilt_designs' do
    it 'creates a quilt design and returns the new resource' do
      auth_user

      token = csrf_token
      post '/api/v1/quilt_designs', params: {
        quilt_design: {
          name: 'Blue Star',
          status: 'In progress',
          construction: {
            top: 'machine pieced',
            filler: 'batting',
            bottom: 'solid'
          },
          quilting: 'hand quilted',
          designed_by: 'Jane',
          created_by: 'Jane',
          notes: 'Sample project'
        }
      }, headers: {
        'X-CSRF-Token' => token
      }

      expect(response).to have_http_status(:created)
      body = JSON.parse(response.body)
      expect(body['id']).to be_present
      expect(body['name']).to eq('Blue Star')
      expect(body['construction']).to include('top' => 'machine pieced', 'filler' => 'batting', 'bottom' => 'solid')
      expect(body['quilting']).to eq('hand quilted')
      expect(QuiltDesign.count).to eq(1)
      expect(QuiltDesign.first.user).to eq(user)
    end
  end

  describe 'GET /api/v1/quilt_designs' do
    it 'returns a list of quilt designs for the authenticated user' do
      auth_user

      QuiltDesign.create!(
        user: user,
        name: 'Blue Star',
        status: 'Complete',
        construction: { top: 'applique', filler: 'cotton', bottom: 'solid' },
        quilting: 'machine quilted'
      )

      get '/api/v1/quilt_designs'
      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)
      expect(body).to be_an(Array)
      expect(body.length).to eq(1)
      expect(body.first['name']).to eq('Blue Star')
      expect(body.first['construction']).to include('top' => 'applique', 'filler' => 'cotton', 'bottom' => 'solid')
    end
  end
end
