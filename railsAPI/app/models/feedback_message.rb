class FeedbackMessage < ApplicationRecord
  FEATURE_OPTIONS = [
    "Block design editor", "Quilt layout editor", "Fabric library / swatches",
    "Reference materials", "Fabric calculator", "Freehand drawing"
  ].freeze

  validate :validate_email_format
  validate :validate_at_least_one_detail
  validate :validate_feature_list

  validates :name, :quilting_experience, :price_interest, length: { maximum: 200 }, allow_blank: true
  validates :favorite_feature, :pain_point, length: { maximum: 2000 }, allow_blank: true

  private

  def validate_email_format
    return if email.blank?
    unless email.match?(URI::MailTo::EMAIL_REGEXP)
      errors.add(:email, "must be a valid address")
    end
  end

  def validate_at_least_one_detail
    feedback_fields = [name, email, quilting_experience, favorite_feature, pain_point, price_interest, most_valuable_features]
    if feedback_fields.all? { |field| field.blank? || (field.is_a?(Array) && field.empty?) }
      errors.add(:base, "Please provide at least one detail about your experience")
    end
  end

  def validate_feature_list
    return if most_valuable_features.blank?
    invalid = most_valuable_features - FEATURE_OPTIONS
    errors.add(:most_valuable_features, "contains invalid selections") if invalid.any?
  end
end
