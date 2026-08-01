# README

This README would normally document whatever steps are necessary to get the
application up and running.

Things you may want to cover:

* Ruby version

* System dependencies

* Configuration

* Database creation

* Database initialization

* How to run the test suite

* Services (job queues, cache servers, search engines, etc.)

* Deployment instructions

* ...

## バックA担当：Productモデル構築メモ

### 実行したコマンド
- `bin/rails generate model Product ...`
- `bin/rails db:migrate`

### 実装したバリデーション仕様
- `name`, `original_price`, `discount_price`, `quantity`, `category` は必須入力
- `original_price` > 0（元値は1円以上）
- `discount_price` >= 0（割引価格は0円以上）
- `discount_price` < `original_price`（割引価格は元値未満であること）
- `status`: `on_sale` (0: 販売中), `sold_out` (1: 売り切れ)