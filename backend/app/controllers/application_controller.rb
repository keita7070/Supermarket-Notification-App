class ApplicationController < ActionController::API
  include Authenticatable          

  rescue_from ActiveRecord::RecordNotFound do
    render json: { error: "Resource not found" }, status: :not_found
  end
end
