# frozen_string_literal: true

class UserPolicy < ApplicationPolicy
  def index?
    admin_or_above?
  end

  def show?
    admin_or_above? || own_profile?
  end

  def create?
    false
  end

  def update?
    admin_or_above? || own_profile?
  end

  def destroy?
    admin_or_above?
  end

  def update_role?
    admin_or_above?
  end

  class Scope < Scope
    def resolve
      if user.admin? || user.owner?
        scope.all
      else
        scope.where(id: user.id)
      end
    end
  end

  protected

  def own_profile?
    @record.id == @user.id
  end
end
