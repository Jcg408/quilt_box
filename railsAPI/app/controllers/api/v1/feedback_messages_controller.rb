module Api
  module V1
    class FeedbackMessagesController < Api::BaseController
      before_action :enforce_rate_limit, only: :create

      MAX_TEXT_LENGTH = 2000
      MAX_FEATURE_COUNT = 6
      MAX_FEEDBACK_REQUESTS_PER_WINDOW = 5
      RATE_LIMIT_WINDOW = 1.hour
      FEATURE_OPTIONS = [
        "Block design editor",
        "Quilt layout editor",
        "Fabric library / swatches",
        "Reference materials",
        "Fabric calculator",
        "Freehand drawing"
      ].freeze

      def create
        payload = normalize_payload

        if payload[:company_name].present?
          render json: { error: "Invalid submission" }, status: :unprocessable_entity
          return
        end

        validation_error = validate_payload(payload)
        if validation_error
          render json: { error: validation_error }, status: :unprocessable_entity
          return
        end

        feedback_message = FeedbackMessage.new(
          name: payload[:name],
          email: payload[:email],
          quilting_experience: payload[:quilting_experience],
          favorite_feature: payload[:favorite_feature],
          pain_point: payload[:pain_point],
          most_valuable_features: payload[:most_valuable_features],
          price_interest: payload[:price_interest],
          company_name: payload[:company_name],
          ip_address: client_ip
        )

        if feedback_message.save
          begin
            FeedbackMailer.demo_feedback(feedback_message).deliver_now
            feedback_message.update!(mail_status: "sent")
          rescue StandardError => e
            Rails.logger.error("[FeedbackMailer] #{e.class}: #{e.message}")
            feedback_message.update!(mail_status: "failed")
          end

          render json: { message: "Thanks for your feedback!", id: feedback_message.id }, status: :created
          return
        end

        render json: { errors: feedback_message.errors }, status: :unprocessable_entity
      rescue StandardError => e
        Rails.logger.error("[FeedbackMailer] #{e.class}: #{e.message}")
        render json: { error: "Unable to send feedback right now. Please try again later." }, status: :unprocessable_entity
      end

      private

      def enforce_rate_limit
        key = "feedback_message_rate_limit:#{client_ip}"
        current_count = safe_rate_limit_read(key)

        if current_count >= MAX_FEEDBACK_REQUESTS_PER_WINDOW
          Rails.logger.warn("[FeedbackMailer] rate limit exceeded for #{client_ip}")
          render json: { error: "Too many feedback submissions. Please try again later." }, status: :too_many_requests
          return
        end

        safe_rate_limit_write(key, current_count + 1)
      end

      class << self
        def rate_limit_store
          @rate_limit_store ||= begin
            if Rails.cache.is_a?(ActiveSupport::Cache::NullStore)
              ActiveSupport::Cache::MemoryStore.new
            else
              Rails.cache
            end
          rescue StandardError => e
            Rails.logger.warn("[FeedbackMailer] cache backend unavailable, using in-memory fallback: #{e.class}: #{e.message}")
            ActiveSupport::Cache::MemoryStore.new
          end
        end
      end

      def rate_limit_store
        self.class.rate_limit_store
      end

      def safe_rate_limit_read(key)
        rate_limit_store.read(key).to_i
      rescue StandardError => e
        Rails.logger.warn("[FeedbackMailer] cache read failed for #{key}: #{e.class}: #{e.message}")
        0
      end

      def safe_rate_limit_write(key, value)
        rate_limit_store.write(key, value, expires_in: RATE_LIMIT_WINDOW)
      rescue StandardError => e
        Rails.logger.warn("[FeedbackMailer] cache write failed for #{key}: #{e.class}: #{e.message}")
      end

      def client_ip
        forwarded_for = request.headers["HTTP_X_FORWARDED_FOR"].to_s.split(",").first.to_s.strip
        forwarded_for.presence || request.remote_ip || "unknown"
      end

      def normalize_payload
        {
          name: sanitize_text(params[:name]),
          email: sanitize_text(params[:email]),
          quilting_experience: sanitize_text(params[:quilting_experience]),
          favorite_feature: sanitize_text(params[:favorite_feature]),
          pain_point: sanitize_text(params[:pain_point]),
          most_valuable_features: sanitize_features(params[:most_valuable_features]),
          price_interest: sanitize_text(params[:price_interest]),
          company_name: sanitize_text(params[:company_name])
        }
      end

      def sanitize_text(value)
        value.to_s.strip.presence
      end

      def sanitize_features(value)
        Array.wrap(value).flatten.map { |entry| sanitize_text(entry) }.compact.uniq.take(MAX_FEATURE_COUNT)
      end

      def validate_payload(payload)
        if payload.values.reject { |value| value.blank? }.empty?
          return "Please include at least one detail in the feedback form."
        end

        if payload[:email].present? && !valid_email?(payload[:email])
          return "Email must be a valid address when provided."
        end

        if payload[:quilting_experience].present? && payload[:quilting_experience].length > MAX_TEXT_LENGTH
          return "Quilting experience is too long."
        end

        if payload[:favorite_feature].present? && payload[:favorite_feature].length > MAX_TEXT_LENGTH
          return "What stood out most is too long."
        end

        if payload[:pain_point].present? && payload[:pain_point].length > MAX_TEXT_LENGTH
          return "What felt frustrating is too long."
        end

        if payload[:price_interest].present? && payload[:price_interest].length > MAX_TEXT_LENGTH
          return "Price interest is too long."
        end

        if payload[:name].present? && payload[:name].length > MAX_TEXT_LENGTH
          return "Name is too long."
        end

        if payload[:most_valuable_features].present? && payload[:most_valuable_features].any? { |feature| !FEATURE_OPTIONS.include?(feature) }
          return "One or more feature selections are invalid."
        end

        if payload[:most_valuable_features].length > MAX_FEATURE_COUNT
          return "Too many feature selections were submitted."
        end

        if payload[:company_name].present?
          return "Invalid submission."
        end

        nil
      end

      def valid_email?(email)
        email.match?(/\A[\w.+\-]+@[a-z\d\-.]+\.[a-z]+\z/i)
      end
    end
  end
end
