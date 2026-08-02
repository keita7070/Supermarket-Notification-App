class CreateSubscriptions < ActiveRecord::Migration[7.0]
  def change
    create_table :subscriptions do |t|
      t.text :endpoint, null: false       # プッシュ通知の送信先URL
      t.string :p256dh, null: false       # 暗号化に必要な公開鍵
      t.string :auth, null: false         # 暗号化に必要な認証シークレット
      t.references :user, null: false, foreign_key: true # どのユーザーの端末か

      t.timestamps
    end
  end
end