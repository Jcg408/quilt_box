module Api
  module V1
    class UsersController < Api::BaseController
      before_action :authenticate_user!, only: [:update]
      before_action :set_user, only: [:show, :update]

      def index
        authorize User.new
        users = User.all
        render json: users.map { |u| UserSerializer.new(u).as_json }, status: :ok
      end

      def show
        authorize @user
        render json: UserSerializer.new(@user).as_json, status: :ok
      end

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
        authorize @user

        metadata_attrs = user_metadata_params[:metadata] || {}
        role_param = user_role_params[:role]

        update_attrs = { metadata: @user.metadata.merge(metadata_attrs) }

        if role_param.present? && current_user.admin? || current_user.owner?
          update_attrs[:role] = role_param
        end

        if @user.update(update_attrs)
          render json: UserSerializer.new(@user).as_json, status: :ok
        else
          render json: { errors: @user.errors }, status: :unprocessable_entity
        end
      end

      private

      def set_user
        @user = params[:id].present? ? User.find(params[:id]) : current_user
      end

      def user_params
        params.require(:user).permit(:first_name, :last_name, :email, :password, :password_confirmation)
      end

      def user_metadata_params
        params.require(:user).permit(metadata: {})
      end

      def user_role_params
        params.require(:user).permit(:role)
      rescue ActionController::ParameterMissing
        { role: nil }
      end
    end
  end
end
