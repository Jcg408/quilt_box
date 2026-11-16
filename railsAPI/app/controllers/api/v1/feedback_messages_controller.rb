module Api
  module V1
    class FeedbackMessagesController  < Api::BaseController
      before_action :enforce_rate_limit, only: :create
      before_action :authenticate_user!, except: :create
      before_action :set_feedback_message, only: :show

      RATE_LIMIT_WINDOW = 1.hour
      MAX_FEEDBACK_REQUESTS = 5

      def index
        authorize FeedbackMessage.new
        @feedback_messages = FeedbackMessage.all
        render json: @feedback_messages.map { |fm| FeedbackMessageSerializer.new(fm).as_json }, status: :ok
      end

      def show
        authorize @feedback_message
        render json: FeedbackMessageSerializer.new(@feedback_message).as_json, status: :ok
      end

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
          render json: { error: error_message_from(feedback_message.errors) }, status: :unprocessable_entity
        end
      rescue StandardError => e
        Rails.logger.error("[Feedback] Controller crash: #{e.class}: #{e.message}")
        render json: { error: "Unable to send feedback right now. Try again later." }, status: :unprocessable_entity
      end


      private

      def set_feedback_message
        @feedback_message = FeedbackMessage.find(params[:id])
      end

      def enforce_rate_limit
        key = "feedback_limit:#{client_ip}"
        
        begin
          current_count = rate_limit_store.read(key).to_i
          
          if current_count >= MAX_FEEDBACK_REQUESTS
            Rails.logger.warn("[Feedback] Rate limit exceeded for #{client_ip}")
            render json: { error: "Too many feedback submissions. Try again later." }, status: :too_many_requests
            return
          end
          
          rate_limit_store.write(key, current_count + 1, expires_in: RATE_LIMIT_WINDOW)
        rescue StandardError => e
          Rails.logger.warn("[Feedback] Rate limit store error: #{e.class}: #{e.message}")
          # Fall back gracefully - allow the request to proceed
        end
      end

      def rate_limit_store
        Rails.cache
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

      def error_message_from(errors)
        return errors.full_messages.first if errors.any?
        "Invalid submission"
      end
    end
  end
end
