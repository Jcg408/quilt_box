module Api
  class BaseController < ActionController::API
    include ActionController::Cookies

    helper_method :current_user

    # Set default format to JSON
    before_action :set_default_format

    # Error handling
    rescue_from ActiveRecord::RecordNotFound, with: :not_found
    rescue_from ActiveRecord::RecordInvalid, with: :unprocessable_entity
    rescue_from ActionController::ParameterMissing, with: :bad_request

    private

    def current_user
      @current_user ||= User.find_by(id: session[:user_id])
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
        details: exception.record&.errors&.full_messages
      }, status: :unprocessable_entity
    end

    def bad_request(exception)
      render json: { error: exception.message }, status: :bad_request
    end
  end
end
