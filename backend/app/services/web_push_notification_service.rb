class WebPushNotificationService
  def initialize(product)
    @product = product
  end

  def call
    # TODO: 実際のプッシュ通知送信処理（WebPush等）をここに実装
    # MVP用の仮実装として、ここでは常に true（成功）を返すようにします
    Rails.logger.info "通知送信成功: #{@product.name}"
    true
  end
end