class DesignPayloadSerializer
  include ActiveModel::Model

  VALID_SHAPE_TYPES = %w[
    rectangle
    square
    parallelogram
    circle
    quarter-circle
    right-triangle
    triangle
    hexagon
    pentagon
    line
    path
  ].freeze

  attr_accessor :canvas_data, :settings, :metadata

  validate :canvas_data_is_hash
  validate :canvas_data_shape_items
  validate :settings_is_hash
  validate :metadata_is_hash

  def initialize(attributes = {})
    super(attributes)
    @canvas_data = parse_json_field(attributes[:canvas_data], :canvas_data)
    @settings = parse_json_field(attributes[:settings], :settings)
    @metadata = parse_json_field(attributes[:metadata], :metadata)
  end

  def as_json(*_args)
    {
      canvas_data: canvas_data,
      settings: settings,
      metadata: metadata
    }
  end

  private

  def parse_json_field(value, field)
    case value
    when ActionController::Parameters
      value.to_unsafe_h
    when Hash
      value
    when String
      return {} if value.blank?

      JSON.parse(value)
    else
      {}
    end
  rescue JSON::ParserError
    errors.add(field, "must be valid JSON")
    {}
  end

  def canvas_data_is_hash
    return if canvas_data.is_a?(Hash)

    errors.add(:canvas_data, "must be a JSON object")
  end

  def canvas_data_shape_items
    return unless canvas_data.is_a?(Hash)

    shapes = canvas_data["shapes"] || canvas_data[:shapes]
    return if shapes.nil?
    return if shapes.is_a?(Array) && shapes.each_with_index.all? { |shape, index| shape.is_a?(Hash) && valid_shape?(shape, index) }

    if shapes.is_a?(Array)
      shapes.each_with_index do |shape, index|
        if shape.is_a?(Hash)
          valid_shape?(shape, index)
        else
          errors.add(:canvas_data, "shape at index #{index} must be a JSON object")
        end
      end
    else
      errors.add(:canvas_data, "shapes must be an array")
    end
  end

  def settings_is_hash
    return if settings.is_a?(Hash)

    errors.add(:settings, "must be a JSON object")
  end

  def metadata_is_hash
    return if metadata.is_a?(Hash)

    errors.add(:metadata, "must be a JSON object")
  end

  def valid_shape?(shape, index)
    return false unless valid_shape_type?(shape, index)
    return false unless valid_shape_coordinates?(shape, index)
    return false unless valid_shape_transform?(shape, index)
    return false unless valid_fill?(shape, index)
    return false unless valid_shape_specific_fields?(shape, index)

    true
  end

  def valid_shape_type?(shape, index)
    type = shape["type"] || shape[:type]
    unless type.is_a?(String) && VALID_SHAPE_TYPES.include?(type)
      errors.add(:canvas_data, "shape at index #{index} has invalid type")
      return false
    end

    true
  end

  def valid_shape_coordinates?(shape, index)
    %w[x y].each do |field|
      value = shape[field] || shape[field.to_sym]
      next if numeric?(value)

      errors.add(:canvas_data, "shape at index #{index} must include numeric #{field}")
      return false
    end

    true
  end

  def valid_shape_transform?(shape, index)
    return false unless numeric_field?(shape, index, "rotation")
    return false unless numeric_field?(shape, index, "scaleX")
    return false unless numeric_field?(shape, index, "scaleY")
    return false unless boolean_field?(shape, index, "locked")
    return false unless boolean_field?(shape, index, "aspectRatioLocked")

    true
  end

  def valid_fill?(shape, index)
    fill_type = shape["fillType"] || shape[:fillType]
    unless %w[color image].include?(fill_type)
      errors.add(:canvas_data, "shape at index #{index} has invalid fillType")
      return false
    end

    if fill_type == "image"
      fill_image = shape["fillImageUrl"] || shape[:fillImageUrl]
      unless fill_image.nil? || fill_image.is_a?(String)
        errors.add(:canvas_data, "shape at index #{index} has invalid fillImageUrl")
        return false
      end
    else
      fill_color = shape["fill"] || shape[:fill]
      unless fill_color.nil? || fill_color.is_a?(String)
        errors.add(:canvas_data, "shape at index #{index} has invalid fill color")
        return false
      end
    end

    if shape.key?("fillPatternOffset") || shape.key?(:fillPatternOffset)
      offset = shape["fillPatternOffset"] || shape[:fillPatternOffset]
      unless offset.is_a?(Hash)
        errors.add(:canvas_data, "shape at index #{index} has invalid fillPatternOffset")
        return false
      end
      unless numeric?(offset["x"] || offset[:x]) && numeric?(offset["y"] || offset[:y])
        errors.add(:canvas_data, "shape at index #{index} has invalid fillPatternOffset coordinates")
        return false
      end
    end

    true
  end

  def valid_shape_specific_fields?(shape, index)
    type = shape["type"] || shape[:type]
    case type
    when "rectangle", "square"
      numeric_required_fields(shape, index, %w[width height])
    when "parallelogram"
      numeric_required_fields(shape, index, %w[width height skewX]) && numeric_field?(shape, index, "skewY", required: false)
    when "circle", "quarter-circle"
      numeric_required_fields(shape, index, ["radius"])
    when "right-triangle"
      string_required_fields(shape, index, ["data"])
    when "triangle", "hexagon", "pentagon"
      numeric_required_fields(shape, index, %w[radius sides])
    when "line"
      array_of_numbers_field(shape, index, "points")
    when "path"
      string_required_fields(shape, index, ["data"])
    else
      true
    end
  end

  def numeric_required_fields(shape, index, fields)
    fields.all? do |field|
      numeric_field?(shape, index, field, required: true)
    end
  end

  def string_required_fields(shape, index, fields)
    fields.all? do |field|
      string_field?(shape, index, field, required: true)
    end
  end

  def numeric_field?(shape, index, field, required: false)
    value = shape[field] || shape[field.to_sym]
    if required && !numeric?(value)
      errors.add(:canvas_data, "shape at index #{index} must include numeric #{field}")
      return false
    end

    return true if !required && value.nil?
    return true if numeric?(value)

    errors.add(:canvas_data, "shape at index #{index} has invalid #{field}")
    false
  end

  def string_field?(shape, index, field, required: false)
    value = shape[field] || shape[field.to_sym]
    if required && !value.is_a?(String)
      errors.add(:canvas_data, "shape at index #{index} must include string #{field}")
      return false
    end

    return true if !required && value.nil?
    return true if value.is_a?(String)

    errors.add(:canvas_data, "shape at index #{index} has invalid #{field}")
    false
  end

  def array_of_numbers_field(shape, index, field)
    values = shape[field] || shape[field.to_sym]
    unless values.is_a?(Array) && values.all? { |value| numeric?(value) }
      errors.add(:canvas_data, "shape at index #{index} has invalid #{field}")
      return false
    end

    true
  end

  def boolean_field?(shape, index, field)
    if shape.key?(field)
      value = shape[field]
    elsif shape.key?(field.to_sym)
      value = shape[field.to_sym]
    else
      value = nil
    end

    return true if value == true || value == false

    errors.add(:canvas_data, "shape at index #{index} has invalid #{field}")
    false
  end

  def numeric?(value)
    value.is_a?(Numeric) || value.to_s.match?(/\A-?\d+(\.\d+)?\Z/)
  end
end
