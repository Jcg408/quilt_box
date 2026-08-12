module Api
  module V1
    class BlockDesignsController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_block_design, only: [ :show, :update, :destroy, :export_png, :export_svg, :export_template ]

      # GET /api/v1/block_designs
      def index
        @block_designs = current_user.block_designs
                                     .with_attached_thumbnail
                                     .with_attached_reference_images
                                     .order(created_at: :desc)

        render json: @block_designs, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
      end

      # GET /api/v1/block_designs/:id
      def show
        render json: @block_design, methods: [ :thumbnail_url, :reference_image_urls ]
      end

      # POST /api/v1/block_designs
      def create
        @block_design = current_user.block_designs.build(block_design_params)

        if @block_design.save
          render json: @block_design, status: :created, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
        else
          render json: { errors: @block_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      # PATCH/PUT /api/v1/block_designs/:id
      def update
        if @block_design.update(block_design_params)
          render json: @block_design, methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ]
        else
          render json: { errors: @block_design.errors.to_hash(true) }, status: :unprocessable_entity
        end
      end

      # DELETE /api/v1/block_designs/:id
      def destroy
        @block_design.destroy
        head :no_content
      end

      # GET /api/v1/block_designs/:id/export/png
      def export_png
        # Placeholder for PNG export functionality
        # Will be implemented with BlockDesignExportService
        render json: {
          message: "PNG export endpoint ready",
          design_id: @block_design.id,
          format: "png"
        }, status: :not_implemented
      end

      # GET /api/v1/block_designs/:id/export/svg
      def export_svg
        # Placeholder for SVG export functionality
        # Will be implemented with BlockDesignExportService
        render json: {
          message: "SVG export endpoint ready",
          design_id: @block_design.id,
          format: "svg"
        }, status: :not_implemented
      end

      # GET /api/v1/block_designs/:id/export/template
      def export_template
        # Placeholder for template export functionality
        # Will be implemented with BlockDesignExportService
        render json: {
          message: "Template export endpoint ready",
          design_id: @block_design.id,
          format: "template"
        }, status: :not_implemented
      end

      private

      def set_block_design
        @block_design = current_user.block_designs.find(params[:id])
      end

      def block_design_params
        permitted = params.require(:block_design).permit(
          :name,
          :description,
          :notes,
          :project_id,
          :template_id,
          :thumbnail,
          :canvas_data,
          :settings,
          :metadata,
          reference_images: []
        )

        design_payload = DesignPayloadSerializer.new(
          canvas_data: permitted[:canvas_data],
          settings: permitted[:settings],
          metadata: permitted[:metadata]
        )

        unless design_payload.valid?
          raise ActiveRecord::RecordInvalid.new(
            BlockDesign.new.tap do |design|
              design.errors.copy!(design_payload.errors)
            end
          )
        end

        permitted[:canvas_data] = design_payload.canvas_data
        permitted[:settings] = design_payload.settings
        permitted[:metadata] = design_payload.metadata

        permitted
      end
    end
  end
end
