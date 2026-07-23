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
      metadata: @user.metadata || {}
    }
  end
end
