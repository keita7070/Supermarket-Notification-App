module Authenticatable
  extend ActiveSupport::Concern

  private

  def decoded_token
    header = request.headers["Authorization"]
    token = header&.split(" ")&.last
    return nil unless token

    @decoded_token ||= JsonWebToken.decode(token)
  end

  def authenticate_user_request!
    if decoded_token && decoded_token["type"] == "user" && (@current_user = User.find_by(id: decoded_token["sub"]))
      true
    else
      render json: { error: "認証が必要です" }, status: :unauthorized
    end
  end

  def authenticate_store_request!
    if decoded_token && decoded_token["type"] == "store" && (@current_store = Store.find_by(id: decoded_token["sub"]))
      true
    else
      render json: { error: "認証が必要です" }, status: :unauthorized
    end
  end

  def current_user
    @current_user
  end

  def current_store
    @current_store
  end
end
