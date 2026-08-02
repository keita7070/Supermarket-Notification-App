module Api
  module V1
    module Store
      class SessionsController < ApplicationController
        # APIモードのためCSRF保護をスキップ
        skip_before_action :verify_authenticity_token, raise: false

        def create
          # メールアドレスから店舗を検索
          store = ::Store.find_by(email: params[:email])

          # 店舗が存在し、かつパスワードが一致するか検証
          if store&.authenticate(params[:password])
            token = JsonWebToken.encode(sub: store.id, type: "store")
            render json: {
              status: "success",
              message: "ログインに成功しました",
              store: { id: store.id, name: store.name, email: store.email },
              token: token
            }, status: :ok
          else
            render json: { error: "メールアドレスまたはパスワードが間違っています" }, status: :unauthorized
          end
        end
      end
    end
  end
end
