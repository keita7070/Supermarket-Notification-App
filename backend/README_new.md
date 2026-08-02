# backend

## 🛒 バックエンド API 概要

このディレクトリは、スーパー店舗の売れ残り商品を管理し、通知購読を受け付ける Ruby on Rails バックエンドです。

- フロントエンドと連携して商品一覧・商品詳細・商品登録・更新・削除を提供します。
- Web Push 購読情報を保存し、将来的な通知送信の土台を持ちます。
- `User` は Devise で認証対応済み、`Store` には `has_secure_password` のパスワード保存準備があります。

## 📦 技術スタック

- Ruby on Rails 8.1.x
- PostgreSQL
- Devise (ユーザー認証)
- Web Push (`web-push` gem)
- Puma
- Solid Cache / Queue / Cable
- Bootsnap

## 🚀 セットアップ手順

### 1. backend ディレクトリへ移動

```bash
cd backend
```

### 2. 依存ライブラリをインストール

```bash
bundle install
```

### 3. データベースを作成・マイグレーション・シード投入

```bash
bin/rails db:create db:migrate db:seed
```

### 4. Rails サーバー起動

```bash
bin/rails server
```

- デフォルトの起動先: `http://localhost:3000`
- API ベースパス: `http://localhost:3000/api/v1`

## 🧩 主要 API エンドポイント

### 商品関連

| メソッド | URL | 説明 |
|---|---|---|
| GET | `/api/v1/products` | 販売中商品一覧取得 |
| GET | `/api/v1/products/:id` | 商品詳細取得 |
| POST | `/api/v1/products` | 新規商品登録 |
| PUT/PATCH | `/api/v1/products/:id` | 商品更新 |
| DELETE | `/api/v1/products/:id` | 商品削除 |
| POST | `/api/v1/products/:id/notify` | 指定商品の通知送信処理 |

### サブスクリプション関連

| メソッド | URL | 説明 |
|---|---|---|
| POST | `/api/v1/subscriptions` | Web Push 購読情報の登録/更新 |

## 🗄️ データモデル概要

### `stores`

- `name`: 店舗名
- `email`: ストアログイン用メールアドレス（認証準備用）
- `address`: 住所
- `latitude`, `longitude`: 位置情報
- `business_hours`: 営業時間
- `password_digest`: `has_secure_password` 用

### `products`

- `store_id`: 店舗との関連
- `name`: 商品名
- `image_url`: 商品画像 URL
- `original_price`: 定価
- `discount_price`: 値引き価格
- `quantity`: 在庫数
- `category`: カテゴリ
- `sale_end_at`: セール終了日時
- `status`: 商品ステータス (`draft`, `on_sale`, `sold_out`)

### `subscriptions`

- `endpoint`: プッシュ通知の送信先エンドポイント
- `p256dh`, `auth`: 暗号化情報
- `user_id`: 通知を受け取るユーザー ID

### `users`

- Devise 管理のユーザーアカウント
- `email`, `encrypted_password`, `name`, `notification_enabled`

## 🔧 主要ファイル

- `app/controllers/api/v1/products_controller.rb`
- `app/controllers/api/v1/subscriptions_controller.rb`
- `app/models/product.rb`
- `app/models/store.rb`
- `config/routes.rb`
- `db/schema.rb`
- `db/seeds.rb`
- `config/database.yml`
- `.env` (VAPID キー)

## 📝 注意事項

- `config/routes.rb` では `devise_for :users` が設定されています。ユーザー認証は Devise の標準機能で扱われます。
- `Store` モデルには `has_secure_password` が設定されていますが、現時点では専用のストアログイン用 API は実装されていません。
- `stores` テーブルには `email`, `password_digest` が存在します。
- `.env` には Web Push 用の VAPID キーが設定されています。

## 🧪 テストデータ

`db/seeds.rb` には、デモ用の店舗と複数の売れ残り商品サンプルが定義されています。これにより、起動後すぐに API の動作確認ができます。
