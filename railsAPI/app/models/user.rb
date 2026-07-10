class User < ApplicationRecord
  has_secure_password

  has_many :designs, dependent: :destroy
  has_many :import_images, dependent: :destroy

  before_validation :downcase_email

  validates :email, presence: true, uniqueness: { case_sensitive: false }

  private

  def downcase_email
    email&.downcase!
  end
end
