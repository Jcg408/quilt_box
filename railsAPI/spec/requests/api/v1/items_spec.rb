require 'rails_helper'

RSpec.describe 'Api::V1::Items', type: :request do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "items-request-#{SecureRandom.hex(4)}@example.com",
      password: 'Password123',
      password_confirmation: 'Password123'
    )
  end

  def csrf_token
    get '/api/v1/csrf_token'
    expect(response).to have_http_status(:ok)
    JSON.parse(response.body)['csrfToken']
  end

  def sign_in
    token = csrf_token
    post '/api/v1/session', params: { email: user.email, password: 'Password123' }, headers: { 'X-CSRF-Token' => token }
    expect(response).to have_http_status(:ok)
  end

  it 'creates an item with a file attachment and file metadata' do
    sign_in

    uploaded_file = Rack::Test::UploadedFile.new(
      StringIO.new('png-data'),
      'image/png',
      original_filename: 'fabric-sample.png'
    )

    token = csrf_token
    post '/api/v1/items', params: { item: { name: 'Fabric sample', file: uploaded_file } }, headers: { 'X-CSRF-Token' => token }, as: :multipart

    expect(response).to have_http_status(:created)
    body = JSON.parse(response.body)
    expect(body['name']).to eq('Fabric sample')
    expect(body['file_name']).to eq('fabric-sample.png')
    expect(body['is_image']).to eq(true)
    expect(body['url']).to be_present
  end

  it 'lists the current user\'s items' do
    sign_in

    item = Item.new(user: user, name: 'Saved item')
    item.file.attach(io: StringIO.new('saved'), filename: 'saved.txt', content_type: 'text/plain')
    item.save!

    get '/api/v1/items'

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body.map { |entry| entry['id'] }).to include(item.id)
    expect(body.find { |entry| entry['id'] == item.id }['is_document']).to eq(true)
  end

  it 'shows a single item by id' do
    sign_in

    item = Item.new(user: user, name: 'Detail item')
    item.file.attach(io: StringIO.new('detail'), filename: 'detail.txt', content_type: 'text/plain')
    item.save!

    get "/api/v1/items/#{item.id}"

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body['id']).to eq(item.id)
    expect(body['name']).to eq('Detail item')
  end
end
