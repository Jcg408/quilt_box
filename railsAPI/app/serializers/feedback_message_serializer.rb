class FeedbackMessageSerializer
  def initialize(params)
    @params = params
  end

  # Outputs a completely normalized hash ready for ActiveRecord consumption
  def serialize
    {
      name: normalize_text(@params[:name]),
      email: normalize_text(@params[:email])&.downcase,
      quilting_experience: normalize_text(@params[:quilting_experience]),
      favorite_feature: normalize_text(@params[:favorite_feature]),
      pain_point: normalize_text(@params[:pain_point]),
      price_interest: normalize_text(@params[:price_interest]),
      company_name: normalize_text(@params[:company_name]),
      most_valuable_features: normalize_features(@params[:most_valuable_features])
    }
  end

  private

  def normalize_text(value)
    value.to_s.strip.presence
  end

  def normalize_features(value)
    Array.wrap(value).flatten
         .map { |f| normalize_text(f) }
         .compact
         .uniq
         .take(6) # Limits max features seamlessly
  end
end
