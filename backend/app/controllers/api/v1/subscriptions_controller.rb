module Api
  module V1
    class SubscriptionsController < ApplicationController
      # POST /api/v1/subscriptions
      def create
        # すでに同じエンドポイントが登録されている場合は更新、なければ新規作成
        subscription = Subscription.find_or_initialize_by(endpoint: subscription_params[:endpoint])
        
        subscription.assign_attributes(subscription_params)

        if subscription.save
          render json: { message: "プッシュ通知の購読登録が完了しました！", subscription_id: subscription.id }, status: :created
        else
          render json: { error: subscription.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def subscription_params
        # フロントから送られてくるパラメータを安全に受け取る
        params.require(:subscription).permit(:endpoint, :p256dh, :auth, :user_id)
      end
    end
  end
end