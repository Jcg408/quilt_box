class FeedbackMailerPreview < ActionMailer::Preview
  def demo_feedback
    feedback = FeedbackMessage.first || FeedbackMessage.create!(
      email: 'feedback@example.com',
      name: 'Test User',
      feedback: 'This is a test feedback message for the preview.'
    )
    FeedbackMailer.demo_feedback(feedback)
  end
end
