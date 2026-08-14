class QuiltDesignPayloadSerializer
  include ActiveModel::Model

  attr_accessor :layout_matrix

  validate :layout_matrix_is_hash
  validate :layout_matrix_cells_are_valid

  def initialize(attributes = {})
    super(attributes)
    @layout_matrix = parse_json_field(attributes[:layout_matrix], :layout_matrix)
  end

  def as_json(*_args)
    { layout_matrix: layout_matrix }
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

  def layout_matrix_cells_are_valid
    return unless layout_matrix.is_a?(Hash)

    cells = layout_matrix["cells"] || layout_matrix[:cells]
    return if cells.nil?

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
end
