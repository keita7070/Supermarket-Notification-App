# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end
# テスト用データの初期化
# 【解説】既存データを一度全削除して、何度実行してもきれいな状態から再生成できるようにします
puts "既存のデータを削除中..."
NotificationLog.destroy_all if defined?(NotificationLog)
Product.destroy_all
Store.destroy_all

puts "店舗データ（Store）を作成中..."

# 1. デモ用店舗の作成（管理者ログイン用アカウント）
store = Store.create!(
  name: "スーパータナカ 渋谷本店",
  address: "東京都渋谷区宇田川町 1-2-3",
  latitude: 35.661771,
  longitude: 139.698501,
  business_hours: "09:00 - 22:00",
  email: "tanaka@example.com",
  password: "password1234",
  password_confirmation: "password1234"
)

puts "商品データ（Product）を作成中..."

# 2. ハッカソン映えする画像・データ付き商品の作成
# 商用利用可能な著作権フリー画像（Unsplash）の高画質写真を使用します
products_data = [
  {
    name: "A5ランク黒毛和牛 霜降り焼肉用 300g",
    image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop",
    original_price: 2980,
    discount_price: 1490, # 50% OFF
    quantity: 3,
    category: "精肉",
    sale_end_at: Time.current + 1.hour + 30.minutes, # あと1時間30分で終了
    status: :on_sale
  },
  {
    name: "福岡県産 あまおうイチゴ 1パック",
    image_url: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=800&auto=format&fit=crop",
    original_price: 680,
    discount_price: 340, # 50% OFF
    quantity: 5,
    category: "青果",
    sale_end_at: Time.current + 45.minutes, # あと45分で終了
    status: :on_sale
  },
  {
    name: "自家製ローストビーフ特製弁当",
    image_url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop",
    original_price: 880,
    discount_price: 500, # 43% OFF
    quantity: 2,
    category: "惣菜",
    sale_end_at: Time.current + 2.hours,
    status: :on_sale
  },
  {
    name: "ノルウェー産 生サーモンお刺身パック",
    image_url: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&auto=format&fit=crop",
    original_price: 1280,
    discount_price: 640, # 50% OFF
    quantity: 4,
    category: "鮮魚",
    sale_end_at: Time.current + 1.hour,
    status: :on_sale
  },
  {
    name: "窯焼き手押しピッツァ マルゲリータ",
    image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop",
    original_price: 1100,
    discount_price: 550, # 50% OFF
    quantity: 1,
    category: "惣菜",
    sale_end_at: Time.current + 30.minutes, # 残り時間僅か
    status: :on_sale
  },
  {
    name: "夕採れ有機栽培グリーントマト 1袋",
    image_url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop",
    original_price: 398,
    discount_price: 199, # 50% OFF
    quantity: 8,
    category: "青果",
    sale_end_at: Time.current + 3.hours,
    status: :on_sale
  },
  {
    name: "【売り切れ】プレミアム濃厚海鮮丼",
    image_url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop",
    original_price: 1500,
    discount_price: 750,
    quantity: 0,
    category: "惣菜",
    sale_end_at: Time.current + 10.minutes, # セール終了済み
    status: :sold_out
  }
]

# ループ処理で店舗に紐付く商品を一括作成
products_data.each do |product_attrs|
  store.products.create!(product_attrs)
end

puts "----------------------------------------"
puts "✅ シードデータの作成が完了しました！"
puts "店舗数: #{Store.count} 件"
puts "商品数: #{Product.count} 件 (販売中: #{Product.on_sale.count}件 / 完売: #{Product.sold_out.count}件)"
puts "----------------------------------------"
