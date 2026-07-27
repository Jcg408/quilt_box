module Api
  module V1
    class CsrfTokensController < Api::BaseController
      skip_forgery_protection only: :show

      def show
        render json: { csrfToken: form_authenticity_token }, status: :ok
      end
    end
  end
end
