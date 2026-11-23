class ProspectSerializer
  TEMPLATE_NAMES = {
    'beta_invite' => 'Beta Invite',
    'beta_invite_correction' => 'Beta Invite Correction'
  }.freeze

  def initialize(prospect)
    @prospect = prospect
  end

  def as_json(*_args)
    {
      id: @prospect.id,
      email: @prospect.email,
      name: @prospect.name,
      status: @prospect.status,
      emailed_at: @prospect.invited_at&.iso8601,
      opened_at: @prospect.opened_at&.iso8601,
      clicked_at: @prospect.clicked_at&.iso8601,
      email_sends: format_email_sends,
      created_at: @prospect.created_at&.iso8601,
      updated_at: @prospect.updated_at&.iso8601
    }
  end

  private

  def format_email_sends
    return [] unless @prospect.email_metadata&.dig('email_sends').present?

    @prospect.email_metadata['email_sends'].map do |send|
      {
        template_name: TEMPLATE_NAMES[send['template']] || send['template'],
        sent_at: format_local_datetime(send['sent_at'])
      }
    end
  end

  def format_local_datetime(iso_timestamp)
    return nil unless iso_timestamp.present?

    moment = Time.iso8601(iso_timestamp).utc
    moment.localtime.strftime('%b %d, %Y at %l:%M %p')
  end
end
