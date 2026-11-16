require 'rails_helper'

RSpec.describe UserPolicy, type: :policy do
  let(:admin_user) { Fabricate(:user, role: :admin) }
  let(:owner_user) { Fabricate(:user, role: :owner) }
  let(:regular_user) { Fabricate(:user, role: :user) }
  let(:other_user) { Fabricate(:user, role: :user) }

  describe '#index?' do
    it 'allows admins to view all users' do
      expect(UserPolicy.new(admin_user, User).index?).to be_truthy
    end

    it 'allows owners to view all users' do
      expect(UserPolicy.new(owner_user, User).index?).to be_truthy
    end

    it 'denies regular users from viewing all users' do
      expect(UserPolicy.new(regular_user, User).index?).to be_falsy
    end
  end

  describe '#show?' do
    it 'allows admins to view any user' do
      expect(UserPolicy.new(admin_user, other_user).show?).to be_truthy
    end

    it 'allows owners to view any user' do
      expect(UserPolicy.new(owner_user, other_user).show?).to be_truthy
    end

    it 'allows users to view their own profile' do
      expect(UserPolicy.new(regular_user, regular_user).show?).to be_truthy
    end

    it 'denies users from viewing other users' do
      expect(UserPolicy.new(regular_user, other_user).show?).to be_falsy
    end
  end

  describe '#update?' do
    it 'allows admins to update any user' do
      expect(UserPolicy.new(admin_user, other_user).update?).to be_truthy
    end

    it 'allows owners to update any user' do
      expect(UserPolicy.new(owner_user, other_user).update?).to be_truthy
    end

    it 'allows users to update their own profile' do
      expect(UserPolicy.new(regular_user, regular_user).update?).to be_truthy
    end

    it 'denies users from updating other users' do
      expect(UserPolicy.new(regular_user, other_user).update?).to be_falsy
    end
  end

  describe '#destroy?' do
    it 'allows admins to delete users' do
      expect(UserPolicy.new(admin_user, other_user).destroy?).to be_truthy
    end

    it 'allows owners to delete users' do
      expect(UserPolicy.new(owner_user, other_user).destroy?).to be_truthy
    end

    it 'denies regular users from deleting anyone' do
      expect(UserPolicy.new(regular_user, other_user).destroy?).to be_falsy
    end
  end

  describe '#update_role?' do
    it 'allows admins to update roles' do
      expect(UserPolicy.new(admin_user, other_user).update_role?).to be_truthy
    end

    it 'allows owners to update roles' do
      expect(UserPolicy.new(owner_user, other_user).update_role?).to be_truthy
    end

    it 'denies regular users from updating roles' do
      expect(UserPolicy.new(regular_user, other_user).update_role?).to be_falsy
    end
  end
end
