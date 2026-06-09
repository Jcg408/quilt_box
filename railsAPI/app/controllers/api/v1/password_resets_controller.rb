module Api
  module V1
    class PasswordResetsController < Api::BaseController
      def create
        email = params[:email].to_s.strip.downcase
        password = params[:password].to_s
        password_confirmation = params[:password_confirmation].to_s

        if email.blank? || password.blank? || password_confirmation.blank?
          render json: { error: "Email, password, and password confirmation are required" }, status: :unprocessable_entity
          return
        end

        user = User.find_by(email: email)
        if user.nil?
          render json: { error: "No account found for that email" }, status: :not_found
          return
        end

        if user.update(password: password, password_confirmation: password_confirmation)
          render json: { message: "Password updated successfully. You can now log in." }, status: :ok
        else
          render json: { errors: user.errors }, status: :unprocessable_entity
        end
      end
    end
  end
end