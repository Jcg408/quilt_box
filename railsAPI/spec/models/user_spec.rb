require 'rails_helper'

RSpec.describe User, type: :model do
  describe 'validations' do
    it 'requires an email' do
      user = User.new(password: 'password', password_confirmation: 'password')

      expect(user).not_to be_valid
      expect(user.errors[:email]).to include("can't be blank")
    end

    it 'enforces unique email addresses case-insensitively' do
      User.create!(email: 'existing@example.com', password: 'password', password_confirmation: 'password')
      duplicate = User.new(email: 'Existing@example.com', password: 'password', password_confirmation: 'password')

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:email]).to include('has already been taken')
    end
  end

  describe 'callbacks' do
    it 'downcases email before validation' do
      user = User.create!(email: 'TEST@EXAMPLE.COM', password: 'password', password_confirmation: 'password')

      expect(user.email).to eq('test@example.com')
    end
  end

  describe 'associations' do
    it 'has many designs with dependent destroy' do
      association = described_class.reflect_on_association(:designs)

      expect(association).not_to be_nil
      expect(association.macro).to eq(:has_many)
      expect(association.options[:dependent]).to eq(:destroy)
    end
  end

  describe 'password security' do
    it 'authenticates with a valid password' do
      user = User.create!(email: 'user@example.com', password: 'password', password_confirmation: 'password')

      expect(user.authenticate('password')).to eq(user)
    end

    it 'does not authenticate with an invalid password' do
      user = User.create!(email: 'user@example.com', password: 'password', password_confirmation: 'password')

      expect(user.authenticate('wrongpassword')).to be_falsey
    end
  end
end
