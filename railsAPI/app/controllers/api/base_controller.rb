module Api
  class BaseController < ActionController::API
    include ActionController::Cookies
    include ActionController::RequestForgeryProtection
    include Pundit::Authorization

    helper_method :current_user

    protect_from_forgery with: :exception

    # Set default format to JSON
    before_action :set_default_format

    # Error handling
    rescue_from ActiveRecord::RecordNotFound, with: :not_found
    rescue_from ActiveRecord::RecordInvalid, with: :unprocessable_entity
    rescue_from ActionController::ParameterMissing, with: :bad_request
    rescue_from ActionController::InvalidAuthenticityToken, with: :invalid_authenticity_token
    rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized

    private

    def current_user
      started_at = Process.clock_gettime(Process::CLOCK_MONOTONIC)
      session_user_id = session[:user_id]
      @current_user ||= User.find_by(id: session_user_id) if session_user_id.present?

      if @current_user.nil?
        remembered_email = cookies.signed[:remembered_user_email]
        if remembered_email.present?
          @current_user = User.find_by(email: remembered_email)
          session[:user_id] = @current_user.id if @current_user.present?
        end
      end

      elapsed_ms = ((Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at) * 1000).round(2)

      Rails.logger.info(
        "[AuthTiming] current_user lookup session_id=#{session_user_id.inspect} found=#{!@current_user.nil?} elapsed_ms=#{elapsed_ms}"
      )

      @current_user
    end

    def authenticate_user!
      return if current_user

      render json: { error: "Unauthorized, Please log in" }, status: :unauthorized
    end

    def set_default_format
      request.format = :json unless params[:format]
    end

    def not_found(exception)
      render json: { error: exception.message }, status: :not_found
    end

    def unprocessable_entity(exception)
      render json: {
        error: exception.message,
        details: exception.record&.errors&.full_messages,
        errors: exception.record&.errors&.to_hash(true)
      }, status: :unprocessable_entity
    end

    def bad_request(exception)
      render json: { error: exception.message }, status: :bad_request
    end

    def invalid_authenticity_token
      render json: { error: "Invalid CSRF token" }, status: :unprocessable_entity
    end

    def user_not_authorized
      render json: { error: "You are not authorized to perform this action" }, status: :forbidden
    end
  end
end
