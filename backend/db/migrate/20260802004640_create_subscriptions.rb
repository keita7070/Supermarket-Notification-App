class CreateSubscriptions < ActiveRecord::Migration[8.1]
  def change
    create_table :subscriptions do |t|
      t.text :endpoint
      t.string :p256dh
      t.string :auth
      t.integer :user_id

      t.timestamps
    end
  end
end
