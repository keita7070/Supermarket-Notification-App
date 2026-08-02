class User < ApplicationRecord
  # Deviseのモジュールを安全に読み込ませるための設定
  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable
end