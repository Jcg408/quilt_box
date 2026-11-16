module Api
  module V1
    class ProspectsController < Api::BaseController
      before_action :authenticate_user!, except: :create
      before_action :set_prospect, only: [:show, :send_invitation, :destroy]

      def index
        authorize Prospect.new
        prospects = Prospect.all
        render json: prospects.map { |p| ProspectSerializer.new(p).as_json }, status: :ok
      end

      def show
        authorize @prospect
        render json: ProspectSerializer.new(@prospect).as_json, status: :ok
      end

      def create
        prospect = Prospect.new(prospect_params)

        if prospect.save
          render json: ProspectSerializer.new(prospect).as_json, status: :created
        else
          render json: { error: error_message_from(prospect.errors) }, status: :unprocessable_entity
        end
      rescue StandardError => e
        Rails.logger.error("[Prospects] Controller error: #{e.class}: #{e.message}")
        render json: { error: "Unable to create prospect" }, status: :unprocessable_entity
      end

      def send_invitation
        authorize @prospect
        template_name = params[:template_name] || "beta_invite"

        begin
          InvitationMailer.send_invitation(@prospect, template_name).deliver_now
          @prospect.mark_as_sent!

          render json: {
            message: "Invitation sent successfully",
            prospect: ProspectSerializer.new(@prospect).as_json
          }, status: :ok
        rescue StandardError => e
          Rails.logger.error("[Prospects] Failed to send invitation: #{e.class}: #{e.message}")
          render json: { error: "Failed to send invitation" }, status: :unprocessable_entity
        end
      end

      def destroy
        authorize @prospect
        @prospect.destroy
        render json: { message: "Prospect deleted successfully" }, status: :ok
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Prospect not found" }, status: :not_found
      rescue StandardError => e
        Rails.logger.error("[Prospects] Failed to delete prospect: #{e.class}: #{e.message}")
        render json: { error: "Failed to delete prospect" }, status: :unprocessable_entity
      end

      private

      def set_prospect
        @prospect = Prospect.find(params[:id])
      end

      def prospect_params
        params.permit(:email, :name)
      end

      def error_message_from(errors)
        return errors.full_messages.first if errors.any?
        "Invalid prospect data"
      end
    end
  end
end
