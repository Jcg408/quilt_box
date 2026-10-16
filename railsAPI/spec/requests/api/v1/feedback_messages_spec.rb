require 'rails_helper'

RSpec.describe 'Api::V1::FeedbackMessages', type: :request do
  let(:csrf_token) do
    get '/api/v1/csrf_token'
    expect(response).to have_http_status(:ok)
    JSON.parse(response.body)['csrfToken']
  end

  let(:request_ip) { "203.0.113.#{rand(10..99)}" }

  let(:valid_payload) do
    {
      name: 'Jane Quiltmaker',
      email: 'jane@example.com',
      quilting_experience: 'Beginner',
      favorite_feature: 'The layout editor felt intuitive.',
      pain_point: 'I was not sure how to save a design.',
      most_valuable_features: ['Block design editor', 'Fabric calculator'],
      price_interest: 'Very likely'
    }
  end

  it 'sends a feedback email for a valid submission' do
    expect do
      post '/api/v1/feedback_messages', params: valid_payload, as: :json, headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => request_ip }
    end.to change { ActionMailer::Base.deliveries.count }.by(1)

    expect(response).to have_http_status(:created)
    body = JSON.parse(response.body)
    expect(body['message']).to eq('Thanks for your feedback!')
    expect(FeedbackMessage.count).to eq(1)
    expect(FeedbackMessage.last.email).to eq('jane@example.com')

    email = ActionMailer::Base.deliveries.last
    expect(email.to).to include('info@quiltbox.space')
    expect(email.subject).to eq('QuiltBox Demo Feedback')
    expect(email.text_part.body.decoded).to include('Jane Quiltmaker')
  end

  it 'gracefully falls back when the cache backend is unavailable' do
    broken_store = Object.new
    def broken_store.read(_key)
      raise ActiveRecord::StatementInvalid, 'PG::UndefinedTable: relation "solid_cache_entries" does not exist'
    end

    def broken_store.write(_key, _value, **_options)
      raise ActiveRecord::StatementInvalid, 'PG::UndefinedTable: relation "solid_cache_entries" does not exist'
    end

    allow_any_instance_of(Api::V1::FeedbackMessagesController).to receive(:rate_limit_store).and_return(broken_store)

    expect do
      post '/api/v1/feedback_messages', params: valid_payload, as: :json, headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => request_ip }
    end.not_to raise_error

    expect(response).to have_http_status(:created)
    expect(FeedbackMessage.count).to eq(1)
  end

  it 'rejects invalid email addresses' do
    post '/api/v1/feedback_messages', params: valid_payload.merge(email: 'not-an-email'), as: :json, headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => request_ip }

    expect(response).to have_http_status(:unprocessable_entity)
    body = JSON.parse(response.body)
    expect(body['error']).to match(/valid address/i)
  end

  it 'rejects bot submissions with a honeypot value' do
    post '/api/v1/feedback_messages', params: valid_payload.merge(company_name: 'spammy-company'), as: :json, headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => request_ip }

    expect(response).to have_http_status(:unprocessable_entity)
    body = JSON.parse(response.body)
    expect(body['error']).to eq('Invalid submission')
  end

  it 'rejects empty submissions' do
    post '/api/v1/feedback_messages', params: { name: '' }, as: :json, headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => request_ip }

    expect(response).to have_http_status(:unprocessable_entity)
    body = JSON.parse(response.body)
    expect(body['error']).to match(/at least one detail/i)
  end

  it 'rate-limits repeated submissions from the same IP address' do
    5.times do |index|
      post '/api/v1/feedback_messages',
           params: valid_payload.merge(email: "user#{index}@example.com"),
           as: :json,
           headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => '203.0.113.42' }

      expect(response).to have_http_status(:created)
    end

    post '/api/v1/feedback_messages',
         params: valid_payload.merge(email: 'user6@example.com'),
         as: :json,
         headers: { 'X-CSRF-Token' => csrf_token, 'X-Forwarded-For' => '203.0.113.42' }

    expect(response).to have_http_status(:too_many_requests)
    body = JSON.parse(response.body)
    expect(body['error']).to match(/too many feedback submissions/i)
  end
end
