class Product < ApplicationRecord
  # Storeモデルとのアソシエーション（従属関係）
  belongs_to :store

  # ステータス管理 (0: 販売中, 1: 売り切れ)
  enum status: { on_sale: 0, sold_out: 1 }

  # 【バリデーション設定】
  # 1. 必須チェック (presence: true)
  validates :name, presence: true
  validates :original_price, presence: true
  validates :discount_price, presence: true
  validates :quantity, presence: true
  validates :category, presence: true

  # 2. 数値チェック (numericality)
  # 元の価格は 1円以上
  validates :original_price, numericality: { greater_than: 0 }
  # 割引価格と数量は 0以上
  validates :discount_price, numericality: { greater_than_or_equal_to: 0 }
  validates :quantity, numericality: { greater_than_or_equal_to: 0 }

  # 3. カスタムバリデーション (独自ルールの追加)
  validate :discount_price_must_be_less_than_original_price

  private

  # 割引価格が元の価格以上になっていたらエラーにする
  def discount_price_must_be_less_than_original_price
    return if original_price.blank? || discount_price.blank?

    if discount_price >= original_price
      errors.add(:discount_price, "は元の価格（original_price）より安く設定してください")
    end
  end
end