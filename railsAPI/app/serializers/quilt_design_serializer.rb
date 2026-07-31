class QuiltDesignSerializer
  def initialize(quilt_design)
    @quilt_design = quilt_design
  end

  def as_json(*_args)
    {
      id: @quilt_design.id,
      name: @quilt_design.name,
      status: @quilt_design.status,
      construction: @quilt_design.construction,
      quilting: @quilt_design.quilting,
      designed_by: @quilt_design.designed_by,
      created_by: @quilt_design.created_by,
      notes: @quilt_design.notes,
      metadata: @quilt_design.metadata,
      image_url: @quilt_design.image_url,
      download_url: @quilt_design.download_url,
      created_at: @quilt_design.created_at,
      updated_at: @quilt_design.updated_at
    }
  end
end
