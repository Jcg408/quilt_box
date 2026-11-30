class ProspectMailer < ApplicationMailer
  def send_email(prospect, template_name)
    @prospect = prospect
    @template_name = template_name
    subject = get_subject_for_template(template_name)

    mail(
      to: @prospect.email,
      subject: subject,
      from: ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space"),
      message_id: "<#{SecureRandom.uuid}@quiltbox.space>"
    )

    @prospect.log_email_send(template_name)
  end

  private

  def get_subject_for_template(template_name)
    case template_name
    when "beta_invite"
      "You're Invited to Try QuiltBox Beta"
    when "beta_invite_correction"
      "Important: Corrected QuiltBox Beta Link"
    when "follow_up_feedback"
      "We'd Love Your Feedback on QuiltBox"
    else
      "Message from QuiltBox"
    end
  end
end
