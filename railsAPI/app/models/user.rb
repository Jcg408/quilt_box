class User < ApplicationRecord
  has_secure_password

  has_many :block_designs, dependent: :destroy
  has_many :quilt_designs, dependent: :destroy
  has_many :folders, dependent: :destroy
  has_many :items, dependent: :destroy
  has_one :root_folder, -> { where(parent_id: nil) }, class_name: "Folder", dependent: :destroy

  enum :role, { user: 0, admin: 1, owner: 2 }, default: :user

  after_create :ensure_root_folder!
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

  def ensure_root_folder!
    return if root_folder.present?

    Folder.create!(
      user: self,
      name: "Main",
      parent_id: nil
    )
  end

  def downcase_email
    email&.downcase!
  end

  def password_required?
    new_record? || password.present?
  end
end
