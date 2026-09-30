module Api
  module V1
    class ItemsController < BaseController
      before_action :authenticate_user!
      before_action :set_item, only: [:show, :update, :destroy]

      def index
        items = current_user.items.includes(:folder).order(created_at: :desc)
        render json: items.map { |item| ItemSerializer.new(item).as_json }
      end

      def show
        render json: ItemSerializer.new(@item).as_json
      end

      def create
        item = current_user.items.new(item_params.except(:file))

        if params[:item][:file].present?
          item.file.attach(params[:item][:file])
        end

        if item.save
          render json: ItemSerializer.new(item).as_json, status: :created
        else
          render json: { errors: item.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if params[:item][:file].present?
          @item.file.attach(params[:item][:file])
        end

        if @item.update(item_params.except(:file))
          render json: ItemSerializer.new(@item).as_json
        else
          render json: { errors: @item.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @item.destroy
        head :no_content
      end

      private

      def set_item
        @item = current_user.items.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Item not found or unauthorized" }, status: :not_found
      end

      def item_params
        raw_item_params = params.require(:item)
        permitted = raw_item_params.permit(:name, :description, :folder_id, :file, metadata: {})
        metadata = raw_item_params[:metadata]

        if metadata.present?
          permitted[:metadata] = parse_metadata(metadata)
        end

        permitted
      end

      def parse_metadata(metadata)
        case metadata
        when ActionController::Parameters
          metadata.to_unsafe_h
        when String
          JSON.parse(metadata)
        else
          metadata.to_h
        end
      rescue JSON::ParserError
        {}
      end
    end
  end
end
