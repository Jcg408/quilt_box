class ProspectMailerPreview < ActionMailer::Preview
  def beta_invite
    prospect = Prospect.first || Prospect.create!(
      email: 'preview@example.com',
      name: 'Preview User'
    )
    ProspectMailer.send_email(prospect, 'beta_invite')
  end

  def beta_invite_correction
    prospect = Prospect.first || Prospect.create!(
      email: 'preview@example.com',
      name: 'Preview User'
    )
    ProspectMailer.send_email(prospect, 'beta_invite_correction')
  end
end
