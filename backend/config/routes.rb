Rails.application.routes.draw do
  # ヘルスチェック用ルート（Rails標準）
  get "up" => "rails/health#show", as: :rails_health_check

  # APIエンドポイントの定義 (v1)
  namespace :api do
    namespace :v1 do
      # 商品API（CRUD 5アクション + 個別通知用カスタムアクション）
      resources :products, only: [:index, :show, :create, :update, :destroy] do
        member do
          post :notify
        end
      end

      # プッシュ通知の購読情報登録用ルートを追加
      resources :subscriptions, only: [:create]
    end

  devise_for :users

  root 'users#show'
  end

  # ルートパスの設定（必要な場合にコメントアウトを解除）
  # root "posts#index"
end