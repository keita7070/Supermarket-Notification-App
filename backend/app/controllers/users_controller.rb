class UsersController < ApplicationController
  before_action :authenticate_user_request!

  def show
    @user = current_user
    render json: @user
  end
end
