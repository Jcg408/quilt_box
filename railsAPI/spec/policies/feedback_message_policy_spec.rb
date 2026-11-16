require 'rails_helper'

RSpec.describe FeedbackMessagePolicy, type: :policy do
  let(:admin_user) { Fabricate(:user, role: :admin) }
  let(:owner_user) { Fabricate(:user, role: :owner) }
  let(:regular_user) { Fabricate(:user, role: :user) }
  let(:feedback) { instance_double('FeedbackMessage') }

  describe '#index?' do
    it 'allows admins to view all feedback' do
      expect(FeedbackMessagePolicy.new(admin_user, feedback).index?).to be_truthy
    end

    it 'allows owners to view all feedback' do
      expect(FeedbackMessagePolicy.new(owner_user, feedback).index?).to be_truthy
    end

    it 'denies regular users from viewing all feedback' do
      expect(FeedbackMessagePolicy.new(regular_user, feedback).index?).to be_falsy
    end
  end

  describe '#show?' do
    it 'allows admins to view feedback' do
      expect(FeedbackMessagePolicy.new(admin_user, feedback).show?).to be_truthy
    end

    it 'allows owners to view feedback' do
      expect(FeedbackMessagePolicy.new(owner_user, feedback).show?).to be_truthy
    end

    it 'denies regular users from viewing feedback' do
      expect(FeedbackMessagePolicy.new(regular_user, feedback).show?).to be_falsy
    end
  end

  describe '#create?' do
    it 'allows anyone to create feedback' do
      new_feedback = instance_double('FeedbackMessage')
      expect(FeedbackMessagePolicy.new(regular_user, new_feedback).create?).to be_truthy
      expect(FeedbackMessagePolicy.new(admin_user, new_feedback).create?).to be_truthy
    end
  end

  describe '#update?' do
    it 'allows admins to update feedback' do
      expect(FeedbackMessagePolicy.new(admin_user, feedback).update?).to be_truthy
    end

    it 'denies regular users from updating feedback' do
      expect(FeedbackMessagePolicy.new(regular_user, feedback).update?).to be_falsy
    end
  end

  describe '#destroy?' do
    it 'allows admins to delete feedback' do
      expect(FeedbackMessagePolicy.new(admin_user, feedback).destroy?).to be_truthy
    end

    it 'denies regular users from deleting feedback' do
      expect(FeedbackMessagePolicy.new(regular_user, feedback).destroy?).to be_falsy
    end
  end
end
