module Api
  module V1
    class QuiltDesignsController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_quilt_design, only: [ :show, :update, :destroy ]

      def index
        @quilt_designs = current_user.quilt_designs.order(created_at: :desc)
        render json: @quilt_designs.map { |design| QuiltDesignSerializer.new(design).as_json }
      end

      def show
        render json: QuiltDesignSerializer.new(@quilt_design).as_json
      end

      def create
        permitted = quilt_design_params
        image = permitted.delete(:image)
        @quilt_design = current_user.quilt_designs.build(permitted)
        @quilt_design.image.attach(image) if image.present?

        if @quilt_design.save
          render json: QuiltDesignSerializer.new(@quilt_design).as_json, status: :created
        else
          render json: { errors: @quilt_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      def update
        permitted = quilt_design_params
        image = permitted.delete(:image)
        @quilt_design.assign_attributes(permitted)
        @quilt_design.image.attach(image) if image.present?

        if @quilt_design.save
          render json: QuiltDesignSerializer.new(@quilt_design).as_json
        else
          render json: { errors: @quilt_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      def destroy
        @quilt_design.destroy
        head :no_content
      end

      private

      def set_quilt_design
        @quilt_design = current_user.quilt_designs.find(params[:id])
      end

      def quilt_design_params
        permitted = params.require(:quilt_design).permit(
          :name,
          :designed_by,
          :created_byruction,
          :canvas_data,
          :settings,
          :board_dimensions
        )

        permitted[:metadata] = parse_json_field(permitted[:metadata])
        permitted[:construction] = parse_json_field(permitted[:construction])
        permitted[:canvas_data] = parse_json_field(permitted[:canvas_data])
        permitted[:settings] = parse_json_field(permitted[:settings])
        permitted[:board_dimensions] = parse_json_field(permitted[:board_dimensions])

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
