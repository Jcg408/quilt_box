module Api
  module V1
    class QuiltDesignsController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_quilt_design, only: [ :show, :update, :destroy ]

      def index
        @quilt_designs = current_user.quilt_designs
        .with_attached_thumbnail
        .with_attached_reference_images
        .order(created_at: :desc)

        render json: @quilt_designs.map { |design| QuiltDesignPayloadSerializer.new(design).as_json }
      end

      def show
        render json: QuiltDesignPayloadSerializer.new(@quilt_design).as_json
      end

      def create
        @quilt_design = current_user.quilt_designs.build(quilt_design_params)

        if @quilt_design.save
          render json: QuiltDesignPayloadSerializer.new(@quilt_design).as_json, status: :created
        else
          render json: { errors: @quilt_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      def update
        if @quilt_design.update(quilt_design_params)
          render json: QuiltDesignPayloadSerializer.new(@quilt_design).as_json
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
        raw_params = params.require(:quilt_design).to_unsafe_h.deep_transform_keys do |key|
          key.to_s.underscore
        end
        permitted = ActionController::Parameters.new(raw_params).permit(
          :name,
          :notes,
          :rows,
          :columns,
          :cell_size_inches,
          :binding_width_inches,
          :binding_fill_type,
          :binding_fill_value,
          :background_fill_type,
          :background_fill_value,
          :layout_matrix,
          :thumbnail,
          reference_images: []
        )

        payload = QuiltDesignPayloadSerializer.new(
          layout_matrix: permitted[:layout_matrix]
        )

        unless payload.valid?
          raise ActiveRecord::RecordInvalid.new(
            QuiltDesign.new.tap { |design| design.errors.copy!(payload.errors) }
          )
        end

        permitted[:layout_matrix] = normalize_layout_matrix_keys(payload.layout_matrix)

        permitted
      end

      def normalize_layout_matrix_keys(value)
        case value
        when Hash
          value.each_with_object({}) do |(key, nested_value), normalized|
            normalized[key.to_s.underscore] = normalize_layout_matrix_keys(nested_value)
          end
        when Array
          value.map { |item| normalize_layout_matrix_keys(item) }
        else
          value
        end
      end
    end
  end
end
