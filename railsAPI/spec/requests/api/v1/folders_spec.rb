require 'rails_helper'

RSpec.describe 'Api::V1::Folders', type: :request do
  let(:user) do
    User.create!(
      first_name: 'Test',
      last_name: 'User',
      email: "folders-request-#{SecureRandom.hex(4)}@example.com",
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

  it 'lists the root folders and loose items for the current user' do
    sign_in

    root_folder = user.reload.root_folder
    child = user.folders.create!(name: 'Nested folder', parent: root_folder)
    item = Item.new(user: user, folder: root_folder, name: 'Loose item')
    item.file.attach(io: StringIO.new('content'), filename: 'loose-item.txt', content_type: 'text/plain')
    item.save!

    get '/api/v1/folders'

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body['root']['id']).to eq(root_folder.id)
    expect(body['root']['subfolders'].map { |folder| folder['id'] }).to include(child.id)
    expect(body['root']['items'].map { |entry| entry['id'] }).to include(item.id)
  end

  it 'creates a folder and returns the folder payload' do
    sign_in

    root_folder = user.reload.root_folder
    token = csrf_token
    post '/api/v1/folders', params: { folder: { name: 'New folder', parent_id: root_folder.id } }, headers: { 'X-CSRF-Token' => token }

    expect(response).to have_http_status(:created)
    body = JSON.parse(response.body)
    expect(body['name']).to eq('New folder')
    expect(body['parent_id']).to eq(root_folder.id)
    expect(user.folders.where(parent_id: root_folder.id).last.name).to eq('New folder')
  end

  it 'returns folder, subfolders, and items for a specific folder' do
    sign_in

    parent = user.folders.create!(name: 'Parent folder', parent: user.reload.root_folder)
    child = user.folders.create!(name: 'Child folder', parent: parent)
    item = Item.new(user: user, folder: parent, name: 'Nested item')
    item.file.attach(io: StringIO.new('nested'), filename: 'nested.txt', content_type: 'text/plain')
    item.save!

    get "/api/v1/folders/#{parent.id}"

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body['folder']['id']).to eq(parent.id)
    expect(body['folder']['subfolders'].map { |folder| folder['id'] }).to include(child.id)
    expect(body['folder']['items'].map { |entry| entry['id'] }).to include(item.id)
  end
end
