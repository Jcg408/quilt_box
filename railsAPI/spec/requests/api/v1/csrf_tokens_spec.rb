require 'rails_helper'

RSpec.describe 'Api::V1::CsrfTokens', type: :request do
  describe 'GET /api/v1/csrf_token' do
    it 'returns a CSRF token in JSON' do
      get '/api/v1/csrf_token'

      expect(response).to have_http_status(:ok)

      body = JSON.parse(response.body)
      expect(body['csrfToken']).to be_present
      expect(body['csrfToken']).to be_a(String)
      expect(body['csrfToken'].length).to be > 0
    end
  end
end
