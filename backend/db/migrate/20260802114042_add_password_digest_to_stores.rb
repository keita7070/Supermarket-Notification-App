class AddPasswordDigestToStores < ActiveRecord::Migration[8.1]
  def change
    add_column :stores, :email, :string
    add_index :stores, :email, unique: true
    add_column :stores, :password_digest, :string
  end
end
