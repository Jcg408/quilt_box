require 'rails_helper'
require 'base64'

RSpec.describe QuiltDesign, type: :model do
  let(:user) {Fabricate(:user)}
  describe 'validations' do
    it 'is valid with a name' do
      design = QuiltDesign.new(name: 'Sampler Quilt', user: user)

      expect(design).to be_valid
    end

    it 'is invalid without a name' do
      design = QuiltDesign.new(name: nil, user: user)

      expect(design).not_to be_valid
      expect(design.errors[:name]).to include("can't be blank")
    end
  end
end
