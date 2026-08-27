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

        render json: @quilt_designs, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
      end

      def show
        render json: @quilt_design, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
      end

      def create
        @quilt_design = current_user.quilt_designs.build(quilt_design_params)

        if @quilt_design.save
          render json: @quilt_design, status: :created, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
        else
          render json: { errors: @quilt_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      def update
        if @quilt_design.update(quilt_design_params)
          render json: @quilt_design, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls]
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

        permitted[:layout_matrix] = payload.layout_matrix

        permitted
      end
    end
  end
end
