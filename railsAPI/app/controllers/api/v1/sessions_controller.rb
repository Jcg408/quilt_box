module Api
  module V1
    class SessionsController < Api::BaseController
      REMEMBER_ME_TTL = 15.days

      def create
        started_at = Process.clock_gettime(Process::CLOCK_MONOTONIC)
        user = User.find_by(email: params[:email]&.downcase)
        authenticated = user&.authenticate(params[:password])

        if authenticated
          session[:user_id] = user.id

          if params[:remember_me].to_s == "true"
            remember_user(user)
          else
            clear_remember_user
          end

          elapsed_ms = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at) * 1000).round(2)
          Rails.logger.info("[AuthTiming] session#create success=true email=#{params[:email].to_s.downcase.inspect} elapsed_ms=#{elapsed_ms}")
          render json: UserSerializer.new(user).as_json, status: :ok
        else
          elapsed_ms = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at) * 1000).round(2)
          Rails.logger.info("[AuthTiming] session#create success=false email=#{params[:email].to_s.downcase.inspect} elapsed_ms=#{elapsed_ms}")
          render json: { errors: [ "Invalid email or password" ] }, status: :unauthorized
        end
      end

      def show
        started_at = Process.clock_gettime(Process::CLOCK_MONOTONIC)

        if current_user
          elapsed_ms = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at) * 1000).round(2)
          Rails.logger.info("[AuthTiming] session#show success=true elapsed_ms=#{elapsed_ms}")
          render json: UserSerializer.new(current_user).as_json, status: :ok
        else
          elapsed_ms = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at) * 1000).round(2)
          Rails.logger.info("[AuthTiming] session#show success=false elapsed_ms=#{elapsed_ms}")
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
