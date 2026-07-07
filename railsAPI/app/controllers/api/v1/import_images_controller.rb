module Api
  module V1
    class ImportImagesController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_import_image, only: [ :show, :update, :destroy ]

      def index
        @import_images = current_user.import_images
                                     .with_attached_image
                                     .order(created_at: :desc)

        render json: @import_images.map { |import_image| ImportImageSerializer.new(import_image).as_json }
      end

      def show
        render json: ImportImageSerializer.new(@import_image).as_json
      end

      def create
        @import_image = current_user.import_images.build(import_image_params)

        if @import_image.save
          render json: ImportImageSerializer.new(@import_image).as_json, status: :created
        else
          render json: { errors: @import_image.errors }, status: :unprocessable_entity
        end
      end

      def update
        if @import_image.update(import_image_params)
          render json: ImportImageSerializer.new(@import_image).as_json
        else
          render json: { errors: @import_image.errors }, status: :unprocessable_entity
        end
      end

      def destroy
        @import_image.destroy
        head :no_content
      end

      private

      def set_import_image
        @import_image = current_user.import_images.find(params[:id])
      end

      def import_image_params
        permitted = params.require(:import_image).permit(
          :name,
          :description,
          :image,
          :metadata
        )

        permitted[:metadata] = parse_json_field(permitted[:metadata])
        permitted
      end

      def parse_json_field(value)
        case value
        when ActionController::Parameters
          value.to_unsafe_h
        when Hash
          value
        when String
          return {} if value.blank?

          JSON.parse(value)
        else
          value || {}
        end
      rescue JSON::ParserError
        {}
      end
    end
  end
end
