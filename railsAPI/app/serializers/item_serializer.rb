class ItemSerializer
  def initialize(item)
    @item = item
  end

  def as_json(*_args)
    {
      id: @item.id,
      name: @item.name,
      description: @item.description,
      folder_id: @item.folder_id,
      user_id: @item.user_id,
      created_at: @item.created_at,
      updated_at: @item.updated_at,
      file_name: file_name,
      content_type: content_type,
      file_size: file_size,
      url: url,
      is_image: is_image,
      is_document: is_document
    }
  end

  private

  def file_name
    return unless @item.file.attached?

    @item.file.filename.to_s
  end

  def content_type
    return unless @item.file.attached?

    @item.file.content_type
  end

  def file_size
    return unless @item.file.attached?

    @item.file.byte_size
  end

  def url
    return unless @item.file.attached?

    Rails.application.routes.url_helpers.rails_blob_url(@item.file, only_path: true)
  end

  def is_image
    @item.file.attached? && %w[image/jpeg image/png].include?(@item.file.content_type.to_s)
  end

  def is_document
    @item.file.attached? && %w[
      application/pdf
      application/msword
      text/plain
    ].include?(@item.file.content_type.to_s)
  end
end
