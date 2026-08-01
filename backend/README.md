# 🛒 スーパー売れ残り商品通知アプリ (MVP) - バックエンド API & 設計仕様書

スーパー店舗の売れ残り（値引き）商品を近隣消費者にリアルタイム通知し、フードロス削減を目指すWebアプリケーションのバックエンド（Ruby on Rails API）リポジトリです。

---

## 📋 目次
1. [システム概要 & 技術スタック](#1-システム概要--技術スタック)
2. [データモデル設計 (ER図・テーブル定義)](#2-データモデル設計-er図テーブル定義)
3. [API 仕様書 (エンドポイント一覧)](#3-api-仕様書-エンドポイント一覧)
4. [環境構築 & ローカル起動手順](#4-環境構築--ローカル起動手順)
5. [curl による全 API テスト手順](#5-curl-による全-api-テスト手順)
6. [ディレクトリ構造](#6-ディレクトリ構造)

---

## 1. システム概要 & 技術スタック

### 🎯 目的・特徴
- **フードロス削減**: 店舗側で値引きした商品を登録し、通知を希望する消費者のスマホ（Web Push）へ即時配信します。
- **シンプル設計**: MVP（最小限の製品）として、ユーザー認証や複雑な決済を省き、閲覧・登録・通知トリガーに特化しています。

### 🛠️ 技術スタック
- **バックエンド**: Ruby on Rails 7.x (API Mode)
- **データベース**: PostgreSQL / SQLite (開発環境)
- **フロントエンド（連携先）**: Next.js (TypeScript, PWA対応)
- **通知機能（予定）**: Firebase Cloud Messaging (FCM) / Web Push API

---

## 2. データモデル設計 (ER図・テーブル定義)

### 📊 データモデル概要

```text
[ Store ] 1 --- * [ Product ]
   |
   | (将来用)
   *
[ User ] 1 --- * [ NotificationLog ] * --- 1 [ Product ]
```

### 🗄️ 主要テーブル定義

#### `stores` (店舗)
| カラム名 | 型 | 制約 | 説明 |
|---|---|---|---|
| `id` | integer | PRIMARY KEY | 店舗ID |
| `name` | string | NOT NULL | 店舗名（例: スーパータナカ 渋谷本店） |
| `address` | string | | 住所 |
| `latitude` | float | | 緯度（位置情報検索用） |
| `longitude` | float | | 経度（位置情報検索用） |
| `business_hours` | string | | 営業時間 |
| `created_at / updated_at` | datetime | NOT NULL | タイムスタンプ |

#### `products` (商品)
| カラム名 | 型 | 制約 | 説明 |
|---|---|---|---|
| `id` | integer | PRIMARY KEY | 商品ID |
| `store_id` | integer | FOREIGN KEY, NOT NULL | 店舗ID |
| `name` | string | NOT NULL | 商品名 |
| `image_url` | string | | 商品画像URL |
| `original_price` | integer | NOT NULL | 定価 (円) |
| `discount_price` | integer | NOT NULL | 値引き後価格 (円) |
| `quantity` | integer | NOT NULL, DEFAULT 1 | 残り数量 |
| `category` | string | NOT NULL | カテゴリ（惣菜、精肉、鮮魚など） |
| `sale_end_at` | datetime | | セール終了日時 |
| `status` | integer/enum | NOT NULL, DEFAULT 0 | 状態 (`on_sale`: 販売中, `sold_out`: 完売) |
| `created_at / updated_at` | datetime | NOT NULL | タイムスタンプ |

> 💡 **モデルで定義済みのロジック・メソッド**:
> - `discount_percentage`: 定価と値引き価格から割引率（%）を自動計算（ゼロ除算防止対応済み）。
> - `expired?`: 販売終了日時（`sale_end_at`）を過ぎているか判定。
> - **バリデーション**: `discount_price` は必ず `original_price` より安い金額であることを強制。

#### `users` (ユーザー - 今後利用)
| カラム名 | 型 | 説明 |
|---|---|---|
| `id` | integer | ユーザーID |
| `name` | string | ユーザー名 |
| `email` | string | メールアドレス |
| `notification_enabled` | boolean | 通知受け取りフラグ (デフォルト: true) |

#### `notification_logs` (通知履歴 - 今後利用)
| カラム名 | 型 | 説明 |
|---|---|---|
| `id` | integer | 履歴ID |
| `user_id` | integer | 送信先ユーザーID |
| `product_id` | integer | 対象商品ID |
| `sent_at` | datetime | 送信日時 |

---

## 3. API 仕様書 (エンドポイント一覧)

ベースURL: `http://localhost:3000/api/v1`

| 機能 | HTTPメソッド | エンドポイント | リクエストパラメータ例 | レスポンス期待値 |
|---|---|---|---|---|
| **商品一覧取得** | `GET` | `/products` | なし | `200 OK`: 販売中の商品配列 (JSON) |
| **商品詳細取得** | `GET` | `/products/:id` | なし | `200 OK`: 商品オブジェクト<br>`404 Not Found`: 見つからない場合 |
| **新規商品登録** | `POST` | `/products` | `{"product": {...}}` | `201 Created`: 作成済み商品データ<br>`422 Unprocessable Entity`: バリデーションエラー |
| **商品情報更新** | `PUT` | `/products/:id` | `{"product": {...}}` | `200 OK`: 更新後の商品データ<br>`422 Unprocessable Entity`: エラー |
| **商品削除** | `DELETE` | `/products/:id` | なし | `204 No Content`: レスポンスボディなし |

---

## 4. 環境構築 & ローカル起動手順

初心者開発者でも以下のコマンド順で簡単に動作環境をセットアップできます。

### 1. リポジトリのクローン & 移動
```bash
git clone <repository-url>
cd backend
```

### 2. ライブラリのインストール
```bash
bundle install
```

### 3. データベースのセットアップ & シードデータ投入
```bash
bin/rails db:create
bin/rails db:migrate
bin/rails db:seed
```
> 💡 `db/seeds.rb` にはテスト用店舗（スーパータナカ）および動作確認用の商品サンプルデータが定義されています。

### 4. Rails サーバーの起動
```bash
bin/rails server
```
サーバーが `http://localhost:3000` で起動したら準備完了です！

---

## 5. curl による全 API テスト手順

ターミナルを開き、以下のコマンドを実行して各APIの動作を確認できます。

### ① 商品一覧取得 (GET)
```bash
curl -X GET http://localhost:3000/api/v1/products
```

### ② 商品詳細取得 (GET)
```bash
curl -X GET http://localhost:3000/api/v1/products/1
```

### ③ 新規商品登録 (POST - 正常系)
```bash
curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "product": {
      "name": "特製ローストビーフ丼",
      "image_url": "https://example.com/roastbeef.jpg",
      "original_price": 980,
      "discount_price": 490,
      "quantity": 3,
      "category": "惣菜",
      "sale_end_at": "2026-08-01T21:00:00Z",
      "status": "on_sale"
    }
  }'
```

### ④ 新規商品登録 (POST - バリデーションエラー検証)
割引価格を定価より高く設定して送信すると、422エラーが返ります。
```bash
curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "product": {
      "name": "エラーテスト商品",
      "original_price": 500,
      "discount_price": 1000,
      "quantity": 1,
      "category": "惣菜"
    }
  }'
```

### ⑤ 商品情報の更新 (PUT)
```bash
curl -X PUT http://localhost:3000/api/v1/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "product": {
      "discount_price": 400,
      "quantity": 10
    }
  }'
```

### ⑥ 商品の削除 (DELETE)
```bash
curl -i -X DELETE http://localhost:3000/api/v1/products/1
```
> ※ `HTTP/1.1 204 No Content` が返れば成功です。

### ⑦ 削除後の確認 (404 Not Found 検証)
削除したIDをリクエストし、エラーハンドリングが機能しているか確認します。
```bash
curl -X GET http://localhost:3000/api/v1/products/1
```
> レスポンス: `{"error":"指定された商品が見つかりません"}`

---

## 6. ディレクトリ構造

```text
backend/
├── app/
│   ├── controllers/
│   │   └── api/
│   │       └── v1/
│   │           └── products_controller.rb  # 商品一覧・詳細・登録・更新・削除コントローラー
│   └── models/
│       ├── store.rb                        # 店舗モデル
│       └── product.rb                      # 商品モデル (バリデーション・割引率計算ロジック)
├── config/
│   ├── initializers/
│   │   └── cors.rb                         # Next.jsとのCORS通信許可設定
│   └── routes.rb                           # APIルーティング (/api/v1/products)
├── db/
│   ├── migrate/                            # マイグレーションファイル
│   └── seeds.rb                            # 動作確認用サンプルデータ
└── README.md                               # 本ドキュメント
```