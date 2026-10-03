class QuiltDesign < ApplicationRecord
  belongs_to :user

  has_one_attached :thumbnail
  has_many_attached :reference_images

  validates :name, :rows, :columns, :cell_size_inches, presence: true
  validates :rows, :columns, numericality: { only_integer: true, greater_than: 0 }
  validates :cell_size_inches, :binding_width_inches, numericality: { greater_than_or_equal_to: 0 }

  def block_design_ids
    Array(layout_matrix["blocks"] || layout_matrix[:blocks]).flat_map do |block|
      next [] unless block.is_a?(Hash)

      block["block_design_id"] || block[:block_design_id] || block["blockDesignId"] || block[:blockDesignId]
    end.compact.uniq
  end

  def thumbnail_url
     return unless thumbnail.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    Rails.application.routes.url_helpers.rails_representation_url(
      thumbnail.variant(resize_to_limit: [ 180, 180 ]).processed,
      host: host_options[:host],
      port: host_options[:port]
    )
  end

  def thumbnail_download_url
      return unless thumbnail.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    Rails.application.routes.url_helpers.rails_blob_url(
      thumbnail,
      disposition: "attachment",
      host: host_options[:host],
      port: host_options[:port]
    )
  end

  def reference_image_urls
     return [] unless reference_images.attached?

    host_options = Rails.application.config.action_mailer.default_url_options

    reference_images.map do |image|
      Rails.application.routes.url_helpers.rails_blob_url(
        image,
        host: host_options[:host],
        port: host_options[:port]
      )
    end
  end
end
