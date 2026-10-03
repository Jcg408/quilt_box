class BlockDesignPayloadSerializer
  include ActiveModel::Model

  attr_accessor :block_design

  def initialize(block_design)
    @block_design = block_design
  end

  def as_json(*_args)
    payload = @block_design.as_json(methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ])
    camelize_keys(payload)
  end

  private

  def camelize_keys(value)
    case value
    when Array
      value.map { |item| camelize_keys(item) }
    when Hash
      value.each_with_object({}) do |(key, nested_value), result|
        result[key.to_s.camelize(:lower).to_sym] = camelize_keys(nested_value)
      end
    else
      value
    end
  end
end
