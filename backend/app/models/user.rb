class User < ApplicationRecord
  has_many :notification_logs, dependent: :destroy
  devise :database_authenticatable
  :recoverable, :rememberable, :validatable
end