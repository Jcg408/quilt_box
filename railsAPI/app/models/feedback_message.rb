class FeedbackMessage < ApplicationRecord
  validates :quilting_experience, length: { maximum: 200 }, allow_blank: true
  validates :favorite_feature, length: { maximum: 2000 }, allow_blank: true
  validates :pain_point, length: { maximum: 2000 }, allow_blank: true
  validates :price_interest, length: { maximum: 200 }, allow_blank: true
  validates :name, length: { maximum: 200 }, allow_blank: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "must be a valid address when provided" }, allow_blank: true
  validate :validate_feature_list

  before_validation :normalize_values

  private

  def normalize_values
    self.name = name.to_s.strip.presence
    self.email = email.to_s.strip.presence&.downcase
    self.quilting_experience = quilting_experience.to_s.strip.presence
    self.favorite_feature = favorite_feature.to_s.strip.presence
    self.pain_point = pain_point.to_s.strip.presence
    self.price_interest = price_interest.to_s.strip.presence
    self.company_name = company_name.to_s.strip.presence
    self.most_valuable_features = Array(most_valuable_features).compact.map(&:to_s).map(&:strip).reject(&:blank?).uniq
  end

  def validate_feature_list
    return if most_valuable_features.blank?

    allowed = [
      "Block design editor",
      "Quilt layout editor",
      "Fabric library / swatches",
      "Reference materials",
      "Fabric calculator",
      "Freehand drawing"
    ]

    invalid = most_valuable_features - allowed
    errors.add(:most_valuable_features, "contains invalid selections") if invalid.any?
  end
end
