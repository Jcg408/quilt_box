module Api
  module V1
    class FoldersController < Api::BaseController
      before_action :authenticate_user!
      before_action :set_folder, only: [:show, :update, :destroy]

      def index
        folders = current_user.folders.where(parent_id: nil).order(:name)
        items = current_user.items.where(folder_id: nil).order(:name)

        render json: {
          folders: folders,
          items: items
        }
      end

      def show
        render json: {
          folder: @folder,
          subfolders: @folder.subfolders.order(:name),
          items: @folder.items.order(:name)
        }
      end

      def create
        folder = current_user.folders.new(folder_params)

        if folder.save
          render json: folder, status: :created
        else
          render json: { errors: folder.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @folder.update(folder_params)
          render json: @folder
        else
          render json: { errors: @folder.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @folder.destroy
        head :no_content
      end

      private

      def set_folder
        @folder = current_user.folders.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Folder not found or authorized" }, status: :not_found
      end

      def folder_params
        params.require(:folder).permit(:name, :parent_id)
      end
    end
  end
end
