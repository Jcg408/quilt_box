class InvitationMailer < ApplicationMailer
  def send_invitation(prospect, template_name)
    @prospect = prospect
    @template = EmailTemplate.find_by_name(template_name)

    if @template.blank?
      Rails.logger.error("[InvitationMailer] Template not found: #{template_name}")
      raise "Email template '#{template_name}' not found"
    end

    mail(
      to: @prospect.email,
      subject: @template.subject,
      from: ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space")
    ) do |format|
      format.html { render plain: @template.html_content, content_type: 'text/html' }
      format.text { render plain: @template.text_content || "See HTML version" } if @template.text_content.present?
    end
  end
end
