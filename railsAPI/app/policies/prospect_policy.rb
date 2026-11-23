# frozen_string_literal: true

class ProspectPolicy < ApplicationPolicy
  def index?
    admin_or_above?
  end

  def show?
    admin_or_above?
  end

  def create?
    admin_or_above?
  end

  def update?
    admin_or_above?
  end

  def destroy?
    admin_or_above?
  end

  def send_email?
    admin_or_above?
  end

  class Scope < Scope
    def resolve
      if user.admin? || user.owner?
        scope.all
      else
        scope.none
      end
    end
  end
end
