class FeedbackMailer < ApplicationMailer
  def demo_feedback(feedback)
    @feedback = feedback.is_a?(FeedbackMessage) ? feedback.attributes : feedback
    @subject = "QuiltBox Demo Feedback"

    mail(
      to: ENV.fetch("MAILER_TO_ADDRESS", "info@quiltbox.space"),
      subject: @subject,
      from: ENV.fetch("MAILER_FROM_ADDRESS", "info@quiltbox.space")
    )
  end
end
