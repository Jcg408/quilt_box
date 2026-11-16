# frozen_string_literal: true

class FeedbackMessagePolicy < ApplicationPolicy
  def index?
    admin_or_above?
  end

  def show?
    admin_or_above?
  end

  def create?
    true
  end

  def update?
    admin_or_above?
  end

  def destroy?
    admin_or_above?
  end
end

