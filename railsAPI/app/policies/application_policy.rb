# frozen_string_literal: true

class ApplicationPolicy
  attr_reader :user, :record

  def initialize(user, record)
    @user = user
    @record = record
  end

  def index?
    admin_or_above?
  end

  def show?
    admin_or_above?
  end

  def create?
    admin_or_above?
  end

  def new?
    create?
  end

  def update?
    admin_or_above?
  end

  def edit?
    update?
  end

  def destroy?
    admin_or_above?
  end

  protected

  def admin_or_above?
    user.admin? || user.owner?
  end

  def owner_only?
    user.owner?
  end

  def user_only?
    user.user?
  end

  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      raise NoMethodError, "You must define #resolve in #{self.class}"
    end

    private

    attr_reader :user, :scope
  end
end
