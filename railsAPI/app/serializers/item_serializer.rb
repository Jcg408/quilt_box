class ItemSerializer < ActiveModel::Serializer
  attributes :id, :name, :description, :folder_id, :user_id,
             :created_at, :updated_at, :file_name, :content_type,
             :file_size, :url, :is_image, :is_document, :metadata

  def file_name
    object.file.attached? ? object.file.filename.to_s : nil
  end

  def content_type
    object.file.attached? ? object.file.content_type : nil
  end

  def file_size
    object.file.attached? ? object.file.byte_size : nil
  end

  def url
    return unless object.file.attached?

    Rails.application.routes.url_helpers.rails_blob_url(object.file, only_path: true)
  end

  def is_image
    object.file.attached? && %w[image/jpeg image/png].include?(object.file.content_type.to_s)
  end

  def is_document
    object.file.attached? && %w[
      application/pdf
      application/msword
      text/plain
    ].include?(object.file.content_type.to_s)
  end

  def metadata
    object.metadata || {}
  end
end