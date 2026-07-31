class CustomShapeSerializer
  include ActiveModel::Model

  attr_accessor :id, :name, :shape_type, :shape_data, :metadata, :created_at, :updated_at

  def initialize(custom_shape)
    @id = custom_shape.id
    @name = custom_shape.name
    @shape_type = custom_shape.shape_type
    @shape_data = custom_shape.shape_data
    @metadata = custom_shape.metadata
    @created_at = custom_shape.created_at
    @updated_at = custom_shape.updated_at
  end

  def as_json(*_args)
    {
      id: id,
      name: name,
      shape_type: shape_type,
      shape_data: shape_data,
      metadata: metadata,
      created_at: created_at,
      updated_at: updated_at
    }
  end
end
