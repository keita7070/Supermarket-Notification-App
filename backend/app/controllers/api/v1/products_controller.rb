class Api::V1::ProductsController < ApplicationController
  # show, update, destroy, notify の実行前に、URLの :id を元に対象商品をDBから検索
  before_action :set_product, only: [:show, :update, :destroy, :notify]

  # 1. GET /api/v1/products (商品一覧: F-03)
  def index
    # 販売中(on_sale)の商品のみを取得し、新しい順に並べる
    # ※ includes(:store) でN+1問題を防止
    @products = Product.includes(:store).where(status: :on_sale).order(created_at: :desc)
    @products = @products.where(status: :on_sale) unless params[:all] == "true"
    # データをJSON形式に変換してフロントエンドに返却
    render json: @products.map { |product| product_as_json(product) }
  end

  # 2. GET /api/v1/products/:id (商品詳細: F-04)
  def show
    render json: product_as_json(@product)
  end

  # 3. POST /api/v1/products (商品登録: F-11)
  def create
    # MVP用の仮実装: 最初の店舗データに紐付け（存在しない場合は仮作成）
    store = Store.first || Store.create!(
      name: "スーパータナカ 渋谷本店",
      address: "東京都渋谷区",
      latitude: 35.658,
      longitude: 139.701,
      business_hours: "09:00 - 22:00"
    )

    @product = store.products.build(product_params)

    if @product.save
      render json: product_as_json(@product), status: :created
    else
      render json: { errors: @product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # 4. PUT/PATCH /api/v1/products/:id (商品更新: F-12)
  def update
    if @product.update(product_params)
      render json: product_as_json(@product)
    else
      render json: { errors: @product.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # 5. DELETE /api/v1/products/:id (商品削除: F-12)
  def destroy
    @product.destroy
    head :no_content # 成功時、204 No Content を返却
  end

  # 6. POST /api/v1/products/:id/notify (商品通知カスタムアクション)
  def notify
    # サービスクラスを呼び出して通知処理を実行
    notification_service = WebPushNotificationService.new(@product)

    if notification_service.call
      render json: {
        message: "商品の通知を正常に送信しました！",
        product_id: @product.id
      }, status: :ok
    else
      render json: { error: "通知の送信に失敗しました" }, status: :unprocessable_entity
    end
  end

  private

  # URLの :id を元に商品を検索する共通処理（全6アクション中4つで共有）
  def set_product
    @product = Product.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: "指定された商品が見つかりません" }, status: :not_found
  end

  # 【ストロングパラメーター】登録・更新で受け取りを許可するカラムを指定
  def product_params
    params.require(:product).permit(
      :name, :image_url, :original_price, :discount_price,
      :quantity, :category, :sale_end_at, :status
    )
  end

  # JSONに変換する際、モデルで作った計算結果や関連データも添えて返却
  def product_as_json(product)
    product.as_json.merge(
      discount_percentage: product.discount_rate,
      expired: product.respond_to?(:expired?) ? product.expired? : false,
      store_name: product.store&.name,
      store: product.store && {
        id: product.store.id,
        name: product.store.name,
        address: product.store.address,
        business_hours: product.store.business_hours
      }
    )
  end

end