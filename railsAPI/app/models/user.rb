class User < ApplicationRecord
  has_secure_password

  has_many :block_designs, dependent: :destroy
  has_many :quilt_designs, dependent: :destroy
  has_many :folders, dependent: :destroy
  has_many :items, dependent: :destroy
  has_many :root_folders, -> { where(parent_id: nil) }, class_name: "Folder"

  before_validation :downcase_email

  validates :email, presence: true, uniqueness: { case_sensitive: false }
  validates :password,
            presence: true,
            length: { minimum: 10 },
            format: { with: /\A(?=.*[A-Z])[A-Za-z0-9]+\z/, message: "must contain at least one uppercase letter, alphanumeric" },
            if: :password_required?

  def remember_me_identifier
    email.to_s.downcase
  end

  private

  def downcase_email
    email&.downcase!
  end

  def password_required?
    new_record? || password.present?
  end
end
