class Item < ApplicationRecord
  attribute :metadata, :json, default: {}

  ALLOWED_IMAGE_TYPES = %w[image/jpeg image/png].freeze
  ALLOWED_DOCUMENT_TYPES = %w[
    application/pdf
    text/plain
    application/msword
  ].freeze
  ALLOWED_FILE_TYPES = (ALLOWED_IMAGE_TYPES + ALLOWED_DOCUMENT_TYPES).freeze

  belongs_to :user
  belongs_to :folder, optional: true

  has_one_attached :file

  validates :name, presence: true
  validates :file, presence: true
  validate :allowed_reference_file_type

  private

  def allowed_reference_file_type
    return if file.blank? || file.attached? == false

    content_type = file.content_type.to_s
    return if ALLOWED_FILE_TYPES.include?(content_type)

    filename = file.filename.to_s.downcase
    extension = File.extname(filename)
    return if extension.in?(%w[.jpeg .jpg .png .pdf .txt .doc]) && extension_matches_content_type?(extension, content_type)

    errors.add(:file, 'must be a JPEG, PNG, PDF, TXT, or DOC file.')
  end

  def extension_matches_content_type?(extension, content_type)
    case extension
    when '.jpeg', '.jpg'
      content_type == 'image/jpeg'
    when '.png'
      content_type == 'image/png'
    when '.pdf'
      content_type == 'application/pdf'
    when '.txt'
      content_type == 'text/plain'
    when '.doc'
      content_type == 'application/msword'
    else
      false
    end
  end
end
