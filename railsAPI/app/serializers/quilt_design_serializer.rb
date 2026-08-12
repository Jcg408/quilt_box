class QuiltDesignSerializer
  def initialize(quilt_design)
    @quilt_design = quilt_design
  end

  def as_json(*_args)
    {
      id: @quilt_design.id,
      name: @quilt_design.name,
      construction: @quilt_design.construction,
      canvas_data: @quilt_design.canvas_data,
      settings: @quilt_design.settings,
      board_dimensions: @quilt_design.board_dimensions,
      designed_by: @quilt_design.designed_by,
      created_by: @quilt_design.created_byn.download_url,
      created_at: @quilt_design.created_at,
      updated_at: @quilt_design.updated_at
    }
  end
end
