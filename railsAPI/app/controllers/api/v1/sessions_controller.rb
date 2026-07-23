module Api
  module V1
    class SessionsController < Api::BaseController
      def create
        user = User.find_by(email: params[:email]&.downcase)

        if user&.authenticate(params[:password])
          session[:user_id] = user.id
          render json: UserSerializer.new(user).as_json, status: :ok
        else
          render json: { errors: [ "Invalid email or password" ] }, status: :unauthorized
        end
      end

      def show
        if current_user
          render json: UserSerializer.new(current_user).as_json, status: :ok
        else
          render json: { error: "Unauthorized" }, status: :unauthorized
        end
      end

      def destroy
        session.delete(:user_id)
        head :no_content
      end
    end
  end
end
