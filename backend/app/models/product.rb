class Product < ApplicationRecord
  # Storeモデルとのアソシエーション（従属関係）
  belongs_to :store
  has_many :notification_logs, dependent: :destroy

  # ステータス管理 (draft: 下書き, on_sale: 販売中, sold_out: 売り切れ)
  enum :status, { draft: 0, on_sale: 1, sold_out: 2 }, default: :on_sale

  # ==========================================
  # 【バリデーション設定】
  # ==========================================
  # 1. 必須チェック (presence: true)
  validates :name, presence: true, length: { maximum: 100 }
  validates :category, presence: true, length: { maximum: 50 }
  validates :original_price, presence: true
  validates :discount_price, presence: true
  validates :quantity, presence: true
  validates :sale_end_at, presence: true # 販売終了時間の必須チェック

  # 2. 数値チェック (numericality)
  validates :original_price, numericality: { greater_than: 0 }
  validates :discount_price, numericality: { greater_than_or_equal_to: 0 }
  validates :quantity, numericality: { greater_than_or_equal_to: 0 }

  # 3. カスタムバリデーションの呼び出し宣言
  validate :discount_price_must_be_less_than_original_price
  validate :sale_end_at_must_be_in_the_future # ← ここを追加しました！

  # ==========================================
  # 【スコープ】
  # ==========================================
  # 現在時刻よりも販売終了時間が後のものを "active" として絞り込む
  scope :active, -> { where('sale_end_at > ?', Time.current) }

  # ==========================================
  # 【インスタンスメソッド・クラスメソッド】
  # ==========================================
  def discount_rate
    return 0 if original_price.blank? || discount_price.blank? || original_price <= 0 || discount_price >= original_price

    (((original_price - discount_price).to_f / original_price) * 100).round
  end

  def expired?
    sale_end_at.present? && sale_end_at < Time.current
  end

  def discounted?
    discount_rate > 0
  end

  def self.show_discount(input_price, input_sale)
    product = self.new(original_price: input_price, discount_price: input_sale)

    puts "定価: #{product.original_price} 円"
    puts "販売価格: #{product.discount_price} 円"
    puts "割引率: #{product.discount_rate}% OFF"
  end

  private

  # 販売終了時間が過去または現在になっていないかチェックする
  def sale_end_at_must_be_in_the_future
    return if sale_end_at.blank?

    if sale_end_at <= Time.current
      errors.add(:sale_end_at, "は現在時刻より未来の時間を設定してください")
    end
  end

  # 割引価格が元の価格以上になっていたらエラーにする
  def discount_price_must_be_less_than_original_price
    return if original_price.blank? || discount_price.blank?

    if discount_price >= original_price
      errors.add(:discount_price, "は元の価格（original_price）より安く設定してください")
    end
  end
end