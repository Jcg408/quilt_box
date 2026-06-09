module Api
  module V1
    class SessionsController < Api::BaseController
      def create
        user = User.find_by(email: params[:email]&.downcase)

        if user&.authenticate(params[:password])
          session[:user_id] = user.id
          render json: { id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name }, status: :ok
        else
          render json: { errors: [ "Invalid email or password" ] }, status: :unauthorized
        end
      end

      def show
        if current_user
          render json: { id: current_user.id, email: current_user.email, first_name: current_user.first_name, last_name: current_user.last_name }, status: :ok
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
