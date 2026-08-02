Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      # 既存の一般ユーザー向け・共有機能（そのまま維持）
      resources :products, only: [:index, :show, :create, :update, :destroy] do
        member do
          post :notify
        end
      end
      resources :subscriptions, only: [:create]

      # 【新規追加】ストア専用のルーティング
      namespace :store do
        post 'login', to: 'sessions#create'
      end
    end
  end

  # 既存の一般ユーザー向け設定（そのまま維持）
  devise_for :users
  root 'users#show'
end
