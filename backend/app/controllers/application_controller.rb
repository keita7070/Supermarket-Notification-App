class ApplicationController < ActionController::API
  # ActiveRecord::RecordNotFoundが起きたときの処理
  rescue_from ActiveRecord::RecordNotFound, with: :render_not_found

  private

  def render_not_found
    render json: { error: "Resource not found" }, status: :not_found
  end
end