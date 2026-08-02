class User < ApplicationRecord
  has_many :notification_logs, dependent: :destroy
  has_secure_password
end