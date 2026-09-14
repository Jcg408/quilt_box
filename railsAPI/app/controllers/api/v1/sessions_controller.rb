module Api
  module V1
    class SessionsController < Api::BaseController
      REMEMBER_ME_TTL = 15.days

      def create
        user = User.find_by(email: params[:email]&.downcase)

        if user&.authenticate(params[:password])
          session[:user_id] = user.id

          if params[:remember_me].to_s == "true"
            remember_user(user)
          else
            clear_remember_user
          end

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
        clear_remember_user
        head :no_content
      end

      private

      def remember_user(user)
        cookies.signed[:remembered_user_email] = {
          value: user.remember_me_identifier,
          expires: REMEMBER_ME_TTL.from_now,
          httponly: true,
          secure: Rails.env.production?,
          same_site: :lax
        }
      end

      def clear_remember_user
        cookies.delete(:remembered_user_email)
      end
    end
  end
end
