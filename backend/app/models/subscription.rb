class Subscription < ApplicationRecord
  # 紐づくユーザーがいれば関連付け（今回はオプショナルでも可）
  belongs_to :user, optional: true

  # エンドポイントや暗号化キーが空でないことを保証
  validates :endpoint, presence: true, uniqueness: true
  validates :p256dh, presence: true
  validates :auth, presence: true
end
