class UserSerializer
  def initialize(user)
    @user = user
  end

  def as_json(*_args)
    {
        id: @user.id,
        email: @user.email,
        first_name: @user.first_name,
        last_name: @user.last_name,
        first_initial: @user.first_name[0],
        last_initial: @user.last_name[0],
        role: @user.role,
        is_admin: @user.admin? || @user.owner?,
        is_owner: @user.owner?,
        metadata: @user.metadata || {}
    }
  end
end
