class Product < ApplicationRecord
  # Storeモデルとのアソシエーション（従属関係）
  belongs_to :store

  # ステータス管理 (0: 販売中, 1: 売り切れ)
  enum :status, { draft: 0, on_sale: 1, sold_out: 2 }, default: :on_sale

  # コントローラーやビューなど外部から呼ぶメソッドは private の上に配置します
  def discount_rate
    return 0 if original_price.nil? || original_price.zero?
    ((original_price - discount_price).to_f / original_price * 100).round
  end

  def expired?
    sale_end_at.present? && sale_end_at < Time.current
  end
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

  def discount_rate
    return 0 if original_price.blank? || discount_price.blank? || original_price <= 0 || discount_price >= original_price

    (((original_price - discount_price).to_f / original_price) * 100).round
  end

  private

  # 割引価格が元の価格以上になっていたらエラーにする
  def discount_price_must_be_less_than_original_price
    return if original_price.blank? || discount_price.blank?

    if discount_price >= original_price
      errors.add(:discount_price, "は元の価格（original_price）より安く設定してください")
    end
  end
  
  # 商品は特定の店舗に所属する
  belongs_to :store
  has_many :notification_logs, dependent: :destroy
  # 何%OFFか（割引率）を計算するロジック

  def discounted?
    discount_rate > 0
  end
 
  def self.show_discount(input_price, input_sale)
    product = self.new(original_price: input_price, discount_price: input_sale)

    puts "定価: #{product.original_price} 円"
    puts "販売価格: #{product.discount_price} 円"
    puts "割引率の結果: #{product.discount_rate}% OFF"
  end

end