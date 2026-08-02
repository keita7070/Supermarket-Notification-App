class WebPushNotificationService
  def initialize(product)
    @product = product
  end

  def call
    # 1. データベースに保存されているすべての購読情報（Subscription）を取得
    subscriptions = Subscription.all
    return true if subscriptions.empty?

    # 2. 通知に含めるメッセージ（ペイロード）の作成
    payload = {
      title: "🚨 【売れ残り割引速報】 #{@product.store.name rescue 'お店'}",
      body: "#{@product.name} が ¥{@product.original_price} ⇒ ¥{@product.discount_price} になりました！お見逃しなく！",
      icon: @product.image_url.presence || "/icon.png",
      url: "/products/#{@product.id}"
    }.to_json

    # 3. 登録されているすべてのブラウザに向けてプッシュ通知を送信
    subscriptions.each do |sub|
      begin
        Webpush.payload_send(
          message: payload,
          endpoint: sub.endpoint,
          p256dh: sub.p256dh,
          auth: sub.auth,
          vapid: {
            subject: ENV.fetch("VAPID_SUBJECT", "mailto:admin@example.com"),
            public_key: ENV["VAPID_PUBLIC_KEY"],
            private_key: ENV["VAPID_PRIVATE_KEY"]
          }
        )
      rescue Webpush::InvalidSubscription => e
        # ユーザーがブラウザの通知を拒否したり無効化した場合、古いサブスクリプションを削除
        Rails.logger.warn("無効なサブスクリプションを検出したため削除します: #{e.message}")
        sub.destroy
      rescue StandardError => e
        Rails.logger.error("プッシュ通知の送信に失敗しました: #{e.message}")
      end
    end

    true
  end
end