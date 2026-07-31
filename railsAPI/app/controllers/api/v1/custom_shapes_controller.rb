module Api
  module V1
    class CustomShapesController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_custom_shape, only: [ :destroy ]

      def index
        @custom_shapes = current_user.custom_shapes.order(created_at: :desc)
        render json: @custom_shapes.map { |shape| CustomShapeSerializer.new(shape).as_json }
      end

      def create
        @custom_shape = current_user.custom_shapes.build(custom_shape_params)

        if @custom_shape.save
          render json: CustomShapeSerializer.new(@custom_shape).as_json, status: :created
        else
          render json: { errors: @custom_shape.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      def destroy
        @custom_shape.destroy
        head :no_content
      end

      private

      def set_custom_shape
        @custom_shape = current_user.custom_shapes.find(params[:id])
      end

      def custom_shape_params
        permitted = params.require(:custom_shape).permit(:name, :shape_type, :metadata, shape_data: {})
        permitted[:shape_data] = parse_json_field(permitted[:shape_data])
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
          {}
        end
      rescue JSON::ParserError
        {}
      end
    end
  end
end
