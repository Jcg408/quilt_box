module Api
  class BaseController < ActionController::API
    # JSON API defaults
    respond_to :json

    # Set default format to JSON
    before_action :set_default_format

    # Error handling
    rescue_from ActiveRecord::RecordNotFound, with: :not_found
    rescue_from ActiveRecord::RecordInvalid, with: :unprocessable_entity
    rescue_from ActionController::ParameterMissing, with: :bad_request

    private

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
