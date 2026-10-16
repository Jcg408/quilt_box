module Api
  module V1
    class FeedbackMessagesController  < Api::BaseController
      before_action :enforce_rate_limit, only: :create

      RATE_LIMIT_WINDOW = 1.hour
      MAX_FEEDBACK_REQUESTS = 5
      RATE_LIMIT_STORE = ActiveSupport::Cache::MemoryStore.new

      def create
        serialized_payload = FeedbackMessageSerializer.new(feedback_params).serialize

        if serialized_payload[:company_name].present?
          render json: { error: "Invalid submission" }, status: :unprocessable_entity
          return
        end

        feedback_message = FeedbackMessage.new(serialized_payload.merge(ip_address: client_ip))

        if feedback_message.save
          send_email_safely(feedback_message)
          render json: { message: "Thanks for your feedback!", id: feedback_message.id }, status: :created
        else
          render json: { errors: feedback_message.errors }, status: :unprocessable_entity
        end
      rescue StandardError => e
        Rails.logger.error("[Feedback] Controller crash: #{e.class}: #{e.message}")
        render json: { error: "Unable to send feedback right now. Try again later." }, status: :unprocessable_entity
      end


      private

      def enforce_rate_limit
        key = "feedback_limit:#{client_ip}"
        current_count = RATE_LIMIT_STORE.read(key).to_i

        if current_count >= MAX_FEEDBACK_REQUESTS
          Rails.logger.warn("[Feedback] Rate limit exceeded for #{client_ip}")
          render json: { error: "Too many feedback submissions. Try again later." }, status: :too_many_requests
          return
        end

        RATE_LIMIT_STORE.write(key, current_count + 1, expires_in: RATE_LIMIT_WINDOW)
      end

      def send_email_safely(feedback_message)
        FeedbackMailer.demo_feedback(feedback_message).deliver_now
        feedback_message.update!(mail_status: "sent")
      rescue StandardError => e
        Rails.logger.error("[Feedback] Mailer failed: #{e.class}: #{e.message}")
        feedback_message.update!(mail_status: "failed")
      end

      def feedback_params
        params.permit(
          :name, :email, :quilting_experience, :favorite_feature, 
          :pain_point, :price_interest, :company_name,
          most_valuable_features: []
        )
      end

      def client_ip
        request.headers["HTTP_X_FORWARDED_FOR"].to_s.split(",").first.to_s.strip.presence || request.remote_ip || "unknown"
      end
    end
  end
end
