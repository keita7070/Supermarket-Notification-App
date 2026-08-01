Rails.application.routes.draw do
  # ヘルスチェック用ルート（Rails標準）
  get "up" => "rails/health#show", as: :rails_health_check

  # APIエンドポイントの定義 (v1)
  namespace :api do
    namespace :v1 do
      # 商品一覧(index)と商品詳細(show)のルーティングを許可
      resources :products, only: [:index, :show]
      # :create を追加して POST /api/v1/products を有効化
      resources :products, only: [:index, :show, :create]
    end
  end

  # ルートパスの設定（必要な場合にコメントアウトを解除）
  # root "posts#index"
end