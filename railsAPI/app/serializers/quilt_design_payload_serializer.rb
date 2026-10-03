class QuiltDesignPayloadSerializer
  include ActiveModel::Model

  attr_accessor :layout_matrix, :quilt_design

  validate :layout_matrix_is_hash
  validate :layout_matrix_structure_is_valid

  def initialize(quilt_design_or_attributes = {})
    if quilt_design_or_attributes.is_a?(QuiltDesign)
      @quilt_design = quilt_design_or_attributes
      @layout_matrix = @quilt_design.layout_matrix
      return
    end

    super(quilt_design_or_attributes)
    @layout_matrix = parse_json_field(quilt_design_or_attributes[:layout_matrix], :layout_matrix)
  end

  def as_json(*_args)
    payload = if @quilt_design
      @quilt_design.as_json(methods: [ :thumbnail_url, :thumbnail_download_url, :reference_image_urls ])
    else
      { layout_matrix: layout_matrix }
    end

    payload.deep_transform_keys { |key| key.to_s.camelize(:lower).to_sym }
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

  def layout_matrix_is_hash
    return if layout_matrix.is_a?(Hash)

    errors.add(:layout_matrix, "must be a JSON object")
  end

  def layout_matrix_structure_is_valid
    return unless layout_matrix.is_a?(Hash)

    validate_cells(layout_matrix["cells"] || layout_matrix[:cells] || [])
    validate_blocks(layout_matrix["blocks"] || layout_matrix[:blocks] || [])
  end

  def validate_cells(cells)
    unless cells.is_a?(Array)
      errors.add(:layout_matrix, "cells must be an array")
      return
    end

    cells.each_with_index do |row, row_index|
      unless row.is_a?(Array)
        errors.add(:layout_matrix, "row #{row_index} must be an array")
        next
      end

      row.each_with_index do |cell, col_index|
        next if cell.nil?

        unless cell.is_a?(Hash)
          errors.add(:layout_matrix, "cell #{row_index},#{col_index} must be an object or null")
        end
      end
    end
  end

  def validate_blocks(blocks)
    unless blocks.is_a?(Array)
      errors.add(:layout_matrix, "blocks must be an array")
      return
    end

    blocks.each_with_index do |block, index|
      unless block.is_a?(Hash)
        errors.add(:layout_matrix, "block #{index} must be an object")
        next
      end

      validate_block_integer_field(block, index, "row")
      validate_block_integer_field(block, index, "col")
      validate_block_integer_field(block, index, "width")
      validate_block_integer_field(block, index, "height")
      validate_block_type_field(block, index)
      validate_block_design_id(block, index)
    end
  end

  def validate_block_integer_field(block, index, field)
    value = block[field] || block[field.to_sym] || block[field.to_s.camelize(:lower)] || block[field.to_s.camelize(:lower).to_sym]
    unless value.is_a?(Integer)
      errors.add(:layout_matrix, "block #{index} must include integer #{field}")
    end
  end

  def validate_block_type_field(block, index)
    type = block["type"] || block[:type] || block["type".camelize(:lower)] || block["type".camelize(:lower).to_sym]
    return if type == "block"

    errors.add(:layout_matrix, "block #{index} must have type 'block'")
  end

  def validate_block_design_id(block, index)
    value = block["block_design_id"] || block[:block_design_id] || block["blockDesignId"] || block[:blockDesignId]
    return if value.present?

    errors.add(:layout_matrix, "block #{index} must include block_design_id")
  end
end
