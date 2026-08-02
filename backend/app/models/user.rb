class User < ApplicationRecord
  has_many :notification_logs, dependent: :destroy
  devise :d atabase_authenticatable
  :recoverable, :rememberable, :validatable
end