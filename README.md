# subscription-dash
dashboard for subscription manage

## セットアップ

```bash
npm install
npm start
```

サーバーが `http://localhost:3000` で起動します。

## 機能

### ランダムダミーデータ生成

サーバーを起動するたびに、30〜60件のサブスクリプションダミーデータがランダムに生成されます。顧客名・メールアドレス・プラン・価格・ステータス・日付などが毎回異なる値になります。

- 対応プラン: Free, Starter, Basic, Pro, Business, Enterprise
- 対応ステータス: active, cancelled, past_due, trialing, paused
- 料金は月額・年額がランダムに割り当てられます
- MRR（月次経常収益）とARR（年次経常収益）が自動算出されます

### ダッシュボード画面

ブラウザで `http://localhost:3000` にアクセスすると、以下の情報が表示されます。

- 総サブスクリプション数、MRR、ARR、解約率の概要カード
- ステータス別の棒グラフ
- プラン別の内訳テーブル
- 全サブスクリプション一覧テーブル

### 生データ表示機能

画面右上の「Raw Data」タブをクリックすると、APIから取得した生のJSONデータをブラウザ上で確認できます。

- **Summary**: サマリー情報（MRR、ARR、ステータス集計、プラン別内訳）のJSON
- **Subscriptions**: 全サブスクリプションデータのJSON
- 「Copy to Clipboard」ボタンでJSONをクリップボードにコピーできます

## API エンドポイント

| エンドポイント | 説明 |
|---|---|
| `GET /api/summary` | サマリー情報（MRR、ARR、ステータス集計など） |
| `GET /api/subscriptions` | 全サブスクリプションデータ一覧 |
