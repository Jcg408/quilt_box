class InvitationMailer < ApplicationMailer
  def send_invitation(prospect, template_name)
    @prospect = prospect
    @template_name = template_name

    # Read template from public/email-templates directory
    template_path = File.join(Rails.root, "..", "public/email-templates/#{template_name}.html")
    template_path = File.expand_path(template_path)

    unless File.exist?(template_path)
      Rails.logger.error("[InvitationMailer] Template not found: #{template_path}")
      raise "Email template '#{template_name}' not found at #{template_path}"
    end

    html_content = File.read(template_path)
    subject = get_subject_for_template(template_name)

    mail(
      to: @prospect.email,
      subject: subject,
      from: ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space"),
      message_id: "<#{SecureRandom.uuid}@quiltbox.space>"
    ) do |format|
      format.html { render plain: html_content, content_type: 'text/html' }
    end

    @prospect.log_email_send(template_name)
  end

  private

  def get_subject_for_template(template_name)
    case template_name
    when "beta_invite"
      "You're Invited to Try QuiltBox Beta"
    else
      "Message from QuiltBox"
    end
  end
end
