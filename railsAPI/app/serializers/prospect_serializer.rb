class ProspectSerializer
  def initialize(prospect)
    @prospect = prospect
  end

  def as_json(*_args)
    {
      id: @prospect.id,
      email: @prospect.email,
      name: @prospect.name,
      status: @prospect.status,
      invited_at: @prospect.invited_at&.iso8601,
      opened_at: @prospect.opened_at&.iso8601,
      clicked_at: @prospect.clicked_at&.iso8601,
      created_at: @prospect.created_at&.iso8601,
      updated_at: @prospect.updated_at&.iso8601
    }
  end
end
