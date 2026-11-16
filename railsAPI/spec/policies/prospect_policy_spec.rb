require 'rails_helper'

RSpec.describe ProspectPolicy, type: :policy do
  let(:admin_user) { Fabricate(:user, role: :admin) }
  let(:owner_user) { Fabricate(:user, role: :owner) }
  let(:regular_user) { Fabricate(:user, role: :user) }
  let(:prospect) { instance_double('Prospect') }

  describe '#index?' do
    it 'allows admins to view all prospects' do
      expect(ProspectPolicy.new(admin_user, prospect).index?).to be_truthy
    end

    it 'allows owners to view all prospects' do
      expect(ProspectPolicy.new(owner_user, prospect).index?).to be_truthy
    end

    it 'denies regular users from viewing prospects' do
      expect(ProspectPolicy.new(regular_user, prospect).index?).to be_falsy
    end
  end

  describe '#show?' do
    it 'allows admins to view prospects' do
      expect(ProspectPolicy.new(admin_user, prospect).show?).to be_truthy
    end

    it 'allows owners to view prospects' do
      expect(ProspectPolicy.new(owner_user, prospect).show?).to be_truthy
    end

    it 'denies regular users from viewing prospects' do
      expect(ProspectPolicy.new(regular_user, prospect).show?).to be_falsy
    end
  end

  describe '#create?' do
    it 'allows admins to create prospects' do
      expect(ProspectPolicy.new(admin_user, prospect).create?).to be_truthy
    end

    it 'allows owners to create prospects' do
      expect(ProspectPolicy.new(owner_user, prospect).create?).to be_truthy
    end

    it 'denies regular users from creating prospects' do
      expect(ProspectPolicy.new(regular_user, prospect).create?).to be_falsy
    end
  end

  describe '#update?' do
    it 'allows admins to update prospects' do
      expect(ProspectPolicy.new(admin_user, prospect).update?).to be_truthy
    end

    it 'allows owners to update prospects' do
      expect(ProspectPolicy.new(owner_user, prospect).update?).to be_truthy
    end

    it 'denies regular users from updating prospects' do
      expect(ProspectPolicy.new(regular_user, prospect).update?).to be_falsy
    end
  end

  describe '#destroy?' do
    it 'allows admins to delete prospects' do
      expect(ProspectPolicy.new(admin_user, prospect).destroy?).to be_truthy
    end

    it 'allows owners to delete prospects' do
      expect(ProspectPolicy.new(owner_user, prospect).destroy?).to be_truthy
    end

    it 'denies regular users from deleting prospects' do
      expect(ProspectPolicy.new(regular_user, prospect).destroy?).to be_falsy
    end
  end
end
