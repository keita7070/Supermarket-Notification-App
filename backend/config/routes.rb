Rails.application.routes.draw do
  # ヘルスチェック用ルート（Rails標準）
  get "up" => "rails/health#show", as: :rails_health_check

  # APIエンドポイントの定義 (v1)
  namespace :api do
    namespace :v1 do
      # 商品API（一覧・詳細・作成・更新・削除）
      resources :products, only: [:index, :show, :create, :update, :destroy]
    end
  end

  # ルートパスの設定（必要な場合にコメントアウトを解除）
  # root "posts#index"
end