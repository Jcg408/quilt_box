class EmailTemplate < ApplicationRecord
  validates :name, presence: true, uniqueness: true
  validates :subject, presence: true
  validates :html_content, presence: true

  scope :active_templates, -> { where(active: true) }

  def self.find_by_name(name)
    find_by(name: name)
  end
end
