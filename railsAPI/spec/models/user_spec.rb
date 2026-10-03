require 'rails_helper'

RSpec.describe User, type: :model do
  describe 'validations' do
    it 'requires an email' do
      user = User.new(password: 'Password123', password_confirmation: 'Password123')

      expect(user).not_to be_valid
      expect(user.errors[:email]).to include("can't be blank")
    end

    it 'enforces unique email addresses case-insensitively' do
      User.create!(email: 'existing@example.com', password: 'Password123', password_confirmation: 'Password123')
      duplicate = User.new(email: 'Existing@example.com', password: 'Password123', password_confirmation: 'Password123')

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:email]).to include('has already been taken')
    end
  end

  describe 'callbacks' do
    it 'downcases email before validation' do
      user = User.create!(email: 'TEST@EXAMPLE.COM', password: 'Password123', password_confirmation: 'Password123')

      expect(user.email).to eq('test@example.com')
    end

    it 'creates a default root folder for each user' do
      user = User.create!(email: 'root@example.com', password: 'Password123', password_confirmation: 'Password123')
      root_folder = user.reload.root_folder

      expect(root_folder).to be_present
      expect(root_folder.name).to eq('Main')
      expect(root_folder.parent_id).to be_nil
    end
  end

  describe 'associations' do
    it 'has many block designs with dependent destroy' do
      association = described_class.reflect_on_association(:block_designs)

      expect(association).not_to be_nil
      expect(association.macro).to eq(:has_many)
      expect(association.options[:dependent]).to eq(:destroy)
    end
  end

  describe 'password security' do
    it 'authenticates with a valid password' do
      user = User.create!(email: 'user@example.com', password: 'Password123', password_confirmation: 'Password123')

      expect(user.authenticate('Password123')).to eq(user)
    end

    it 'does not authenticate with an invalid password' do
      user = User.create!(email: 'user@example.com', password: 'Password123', password_confirmation: 'Password123')

      expect(user.authenticate('wrongpassword')).to be_falsey
    end
  end

  describe 'remember me identifier safety' do
    it 'returns only the normalized email and never a password' do
      user = User.create!(email: 'Remember@Example.com', password: 'Password123', password_confirmation: 'Password123')

      expect(user.remember_me_identifier).to eq('remember@example.com')
      expect(user.remember_me_identifier).not_to eq('joeblow@me.com')
      expect(user.remember_me_identifier).not_to eq(user.password)
      expect(user.remember_me_identifier).not_to include('Password123')
    end
  end
end
