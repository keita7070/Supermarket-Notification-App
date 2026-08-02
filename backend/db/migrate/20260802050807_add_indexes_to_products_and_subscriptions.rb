class AddIndexesToProductsAndSubscriptions < ActiveRecord::Migration[8.1]
  def change
    # すでにインデックスが存在していればエラーにせずスキップする
    add_index :products, :store_id, name: "index_products_on_store_id", if_not_exists: true unless index_exists?(:products, :store_id)
  end
end