module Api
  module V1
    class UsersController < Api::BaseController
      before_action :authenticate_user!, only: [:update]

      def create
        user = User.new(user_params)

        if user.save
          session[:user_id] = user.id
          render json: UserSerializer.new(user).as_json, status: :created
        else
          render json: { errors: user.errors }, status: :unprocessable_entity
        end
      end

      def update
        metadata_attrs = user_metadata_params[:metadata] || {}
        if current_user.update(metadata: current_user.metadata.merge(metadata_attrs))
          render json: UserSerializer.new(current_user).as_json, status: :ok
        else
          render json: { errors: current_user.errors }, status: :unprocessable_entity
        end
      end

      private

      def user_params
        params.require(:user).permit(:first_name, :last_name, :email, :password, :password_confirmation)
      end

      def user_metadata_params
        params.require(:user).permit(metadata: {})
      end
    end
  end
end
