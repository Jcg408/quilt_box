class FeedbackMessage < ApplicationRecord
  FEATURE_OPTIONS = [
    "Block design editor", "Quilt layout editor", "Fabric library / swatches",
    "Reference materials", "Fabric calculator", "Freehand drawing"
  ].freeze

  validates :quilting_experience, length: { maximum: 200 }, allow_blank: true
  validates :favorite_feature, length: { maximum: 2000 }, allow_blank: true
  validates :pain_point, length: { maximum: 2000 }, allow_blank: true
  validates :price_interest, length: { maximum: 200 }, allow_blank: true
  validates :name, length: { maximum: 200 }, allow_blank: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "must be a valid address when provided" }, allow_blank: true
  validate :validate_feature_list

  private

  def validate_feature_list
    return if most_valuable_features.blank?
    invalid = most_valuable_features - FEATURE_OPTIONS
    errors.add(:most_valuable_features, "contains invalid selections") if invalid.any?
  end
end
