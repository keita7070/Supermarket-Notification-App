class Store < ApplicationRecord
  # Rails標準のパスワード暗号化・認証機能（bcryptを使用）を有効化
  has_secure_password

  has_many :products, dependent: :destroy

  validates :email, presence: true, uniqueness: true
  validates :name, presence: true
end