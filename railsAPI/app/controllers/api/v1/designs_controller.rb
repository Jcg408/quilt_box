module Api
  module V1
    class DesignsController < Api::BaseController
      before_action :set_design, only: [ :show, :update, :destroy, :export_png, :export_svg, :export_template ]

      # GET /api/v1/designs
      def index
        @designs = Design.all.order(created_at: :desc)
        render json: @designs, include: [ :thumbnail, :reference_images ], methods: [ :thumbnail_url ]
      end

      # GET /api/v1/designs/:id
      def show
        render json: @design, include: [ :thumbnail, :reference_images ], methods: [ :thumbnail_url]
      end

      # POST /api/v1/designs
      def create
        @design = Design.new(design_params)

        if @design.save
          render json: @design, status: :created, include: [ :thumbnail, :reference_images ]
        else
          render json: { errors: @design.errors }, status: :unprocessable_entity
        end
      end

      # PATCH/PUT /api/v1/designs/:id
      def update
        if @design.update(design_params)
          render json: @design, include: [ :thumbnail, :reference_images ]
        else
          render json: { errors: @design.errors }, status: :unprocessable_entity
        end
      end

      # DELETE /api/v1/designs/:id
      def destroy
        @design.destroy
        head :no_content
      end

      # GET /api/v1/designs/:id/export/png
      def export_png
        # Placeholder for PNG export functionality
        # Will be implemented with DesignExportService
        render json: {
          message: "PNG export endpoint ready",
          design_id: @design.id,
          format: "png"
        }, status: :not_implemented
      end

      # GET /api/v1/designs/:id/export/svg
      def export_svg
        # Placeholder for SVG export functionality
        # Will be implemented with DesignExportService
        render json: {
          message: "SVG export endpoint ready",
          design_id: @design.id,
          format: "svg"
        }, status: :not_implemented
      end

      # GET /api/v1/designs/:id/export/template
      def export_template
        # Placeholder for template export functionality
        # Will be implemented with DesignExportService
        render json: {
          message: "Template export endpoint ready",
          design_id: @design.id,
          format: "template"
        }, status: :not_implemented
      end

      private

      def set_design
        @design = Design.find(params[:id])
      end

      def design_params
        params.require(:design).permit(
          :name,
          :description,
          :notes,
          :user_id,
          :project_id,
          :template_id,
          :thumbnail,
          canvas_data: {},
          settings: {},
          metadata: {},
          reference_images: []
        )
      end
    end
  end
end
