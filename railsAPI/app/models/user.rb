class User < ApplicationRecord
  has_secure_password

  has_many :designs, dependent: :destroy
  has_many :import_images, dependent: :destroy

  before_validation :downcase_email

  validates :email, presence: true, uniqueness: { case_sensitive: false }
  validates :password, length: {minimum: 10}, format: { with: /\A(?=.*[A-Z])[A-Za-z0-9]+\z/, 
            message: "must contain at least one uppercase letter, alphnumeric" }, allow_nil: true;

  private

  def downcase_email
    email&.downcase!
  end
end
