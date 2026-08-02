class AddIndexesToProductsAndSubscriptions < ActiveRecord::Migration[7.0]
  def change
    # 店舗ごとの商品検索を高速化
    add_index :products, :store_id

    # 販売ステータスによる絞り込みを高速化
    add_index :products, :status

    # プッシュ通知のエンドポイントの重複防止と検索高速化
    add_index :subscriptions, :endpoint, unique: true if table_exists?(:subscriptions)
  end
end