class Prospect < ApplicationRecord
  enum :status, { pending: 0, sent: 1, bounced: 2, unsubscribed: 3 }, prefix: false

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, allow_blank: true, length: { maximum: 255 }

  scope :pending_invites, -> { where(status: :pending) }
  scope :sent_invites, -> { where(status: :sent) }

  def mark_as_sent!
    update(status: :sent, invited_at: invited_at || Time.current)
    touch(:updated_at)
  end

  def mark_as_opened!
    update(status: :sent, opened_at: Time.current) if opened_at.blank?
  end

  def mark_as_clicked!
    update(status: :sent, clicked_at: Time.current) if clicked_at.blank?
  end

  def log_email_send(template_name)
    metadata = email_metadata || { email_sends: [] }
    metadata[:email_sends] ||= []
    metadata[:email_sends] << {
      template: template_name,
      sent_at: Time.current.iso8601
    }
    update(email_metadata: metadata)
  end
end
