# 開発進捗記録

最終更新: 2026-07-10

このファイルは `docs/project-design-doc.md`（設計書）に対する実装状況のスナップショットと、開発の作業ログを兼ねる。**作業が一区切りつくたびに更新すること。**

---

## 1. 現在のディレクトリ構成

```
learning-audio-app/
├── docs/
│   ├── project-design-doc.md   … 設計書
│   └── progress.md             … 本ファイル
├── backend/
│   ├── src/
│   │   ├── server.js                     … Expressエントリポイント
│   │   ├── db/index.js                   … SQLite接続・スキーマ初期化
│   │   ├── routes/
│   │   │   ├── materials.js              … 教材CRUD API
│   │   │   └── tts.js                    … 読み上げAPI
│   │   ├── repositories/
│   │   │   └── materialsRepository.js    … materialsテーブルへのSQLアクセス
│   │   └── services/
│   │       └── ttsService.js             … VOICEVOX連携（textToSpeech）
│   ├── data/app.db                       … SQLite実体（WALモード）
│   ├── .env.example                      … PORT / VOICEVOX_BASE_URL
│   └── package.json
└── frontend/
    ├── src/
    │   ├── main.jsx / App.jsx            … ルートコンポーネント
    │   ├── api/
    │   │   ├── materials.js              … 教材APIクライアント
    │   │   └── tts.js                    … TTS APIクライアント
    │   ├── components/
    │   │   ├── MaterialForm.jsx          … 教材登録フォーム
    │   │   ├── MaterialList.jsx          … 教材一覧・削除
    │   │   └── MaterialDetail.jsx        … 詳細表示・読み上げ再生
    │   └── index.css
    ├── vite.config.js                    … /api を localhost:3001 にプロキシ、Tailwind v4導入
    └── package.json
```

**技術スタック（実装ベース）**
- バックエンド: Node.js (ESM) + Express 4 + better-sqlite3
- フロントエンド: React 19 + Vite 8 + Tailwind CSS 4（`@tailwindcss/vite`）+ oxlint
- DB: SQLite（`backend/data/app.db`、WALモード、`foreign_keys = ON`）
- TTS: VOICEVOX ローカルAPI（`http://localhost:50021`、設計通り関数分離済み）

認証関連（JWT、bcrypt等）・PDF/Word処理系（pdf-parse、mammoth）のnpmパッケージは**未導入**。

---

## 2. 実装済みの機能

- **教材のテキスト直接入力による登録**（PDF/Wordアップロードは未実装）
- **教材一覧表示**（全件、ユーザー紐付けなし＝誰でも全教材が見える状態）
- **教材詳細表示**
- **教材削除**
- **VOICEVOXによる読み上げ再生**（テキスト→wav変換→ブラウザの`<audio>`で再生）

未実装: ユーザー登録・ログイン、PDF/Word取込、再生位置のシーク保存、プレイリスト、視聴履歴、お気に入り。

---

## 3. 実装済みのAPI

| メソッド | パス | 説明 | 認証 |
|---|---|---|---|
| GET | `/api/health` | ヘルスチェック | 不要 |
| POST | `/api/materials` | 教材作成（`title`, `contentText`必須） | 不要 |
| GET | `/api/materials` | 教材一覧取得（作成日降順、全件） | 不要 |
| GET | `/api/materials/:id` | 教材詳細取得 | 不要 |
| DELETE | `/api/materials/:id` | 教材削除 | 不要 |
| POST | `/api/tts` | テキスト→音声変換（`text`, 任意で`speaker`） | 不要 |

いずれも `user_id` によるフィルタは行っておらず、認証ミドルウェアも存在しない。

---

## 4. データベース構成

### 実装済み（`backend/src/db/index.js` に定義、`CREATE TABLE IF NOT EXISTS`で自動生成）

```sql
CREATE TABLE materials (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER,                      -- 現状は常にNULL（未認証のため）
  title        TEXT NOT NULL,
  content_text TEXT NOT NULL,
  source_type  TEXT NOT NULL DEFAULT 'text',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

現在のレコード数: 2件（動作確認用データ）

### 設計書にあるが未作成のテーブル

- `users`
- `audio_cache`
- `playlists`
- `playlist_items`
- `history`
- `favorites`

`materials.user_id` へのFK制約も未設定（`users`テーブル自体が存在しないため）。

---

## 5. 設計書との差分（未実装機能）

設計書 §2「フェーズ1機能要件」との対比:

| # | 要件 | 状態 |
|---|---|---|
| 1 | ユーザー登録・ログイン（JWT認証） | ❌ 未着手 |
| 2a | テキスト直接入力での教材登録 | ✅ 実装済み |
| 2b | PDF/Wordアップロード＋自動テキスト抽出 | ❌ 未着手（pdf-parse/mammoth未導入） |
| 3 | 教材一覧表示（ユーザーごと） | 🟡 一覧表示は実装済みだが、ユーザー紐付けなし（全件表示） |
| 4 | 読み上げ再生（VOICEVOX、再生/停止/シーク） | 🟡 生成・再生は実装済み。ブラウザ標準`<audio controls>`によりネイティブの再生/停止/シークは可能だが、アプリ独自のシーク位置保存等は無し |
| 5 | プレイリスト機能 | ❌ 未着手 |
| 6 | 視聴履歴 | ❌ 未着手 |
| 7 | お気に入り登録 | ❌ 未着手 |

設計書 §5「実装の進め方」のロードマップに照らすと、**ステップ1（核: テキスト入力→VOICEVOX読み上げ）は完了**。ステップ2（PDF/Word）以降が未着手の状態。

---

## 6. 次に実装すべき内容

設計書の推奨順序（§5）に従うと、次の優先順位が妥当:

1. **PDF/Wordアップロード機能**（`pdf-parse`, `mammoth`導入、`source_type`の`pdf`/`docx`分岐、ファイルアップロード用エンドポイント追加）
2. **ログイン機能（JWT）**とユーザー登録
   - `users`テーブル作成
   - パスワードハッシュ化（bcrypt等）
   - 認証ミドルウェア、`materials`への`user_id`紐付けとフィルタ
3. **プレイリスト機能**（`playlists`, `playlist_items`テーブル）
4. **視聴履歴・お気に入り**（`history`, `favorites`テーブル）
5. UI調整・デプロイ

補足で気になっている点（次回着手前に判断が必要）:
- `audio_cache`テーブルが未実装のため、毎回VOICEVOXにリクエストして音声を生成している（キャッシュなし）。教材が増えると生成コストが増すため、認証機能より先にキャッシュ実装を挟むか検討の余地あり。
- テキストが長い場合のVOICEVOX`/audio_query`のタイムアウト・分割処理は未検証。

---

## 7. 開発ログ

### 現在の開発フェーズ

**フェーズ1（MVP）着手初期** — 設計書ロードマップ「実装の進め方 ステップ1: 認証なしでテキスト入力→VOICEVOX読み上げを動かす」が完了した段階。ステップ2（PDF/Wordアップロード）に進む手前。

### 今日までに実装した機能

- Express + better-sqlite3によるバックエンド雛形一式
- SQLiteの`materials`テーブルとCRUD（作成・一覧・詳細・削除）
- VOICEVOX連携の`textToSpeech`関数（`/audio_query` → `/synthesis`の2段階呼び出し、`speaker`可変、Bufferで返却）
- `POST /api/tts`エンドポイント
- React（Vite + Tailwind v4）によるフロントエンド雛形
- 教材登録フォーム・一覧・詳細・読み上げ再生のUI一式（`MaterialForm` / `MaterialList` / `MaterialDetail`）
- Viteの`/api`プロキシ設定（`localhost:3001`へ）

### 変更・追加したファイル

新規プロジェクトのため、現時点までに作成された全ファイルが対象:

- `backend/src/server.js`
- `backend/src/db/index.js`
- `backend/src/routes/materials.js`
- `backend/src/routes/tts.js`
- `backend/src/services/ttsService.js`
- `backend/src/repositories/materialsRepository.js`
- `backend/.env.example`
- `frontend/src/App.jsx`, `main.jsx`
- `frontend/src/api/materials.js`, `api/tts.js`
- `frontend/src/components/MaterialForm.jsx`, `MaterialList.jsx`, `MaterialDetail.jsx`
- `frontend/vite.config.js`（プロキシ・Tailwindプラグイン追加）

### 動作確認結果

- VOICEVOXローカルAPI: 起動確認済み（`GET /version` → `0.25.2`が返る）
- バックエンドサーバー: 本解析時点では停止中（`GET /api/health`が無応答）。直近の開発では動作していたと見られ、`data/app.db`に教材2件が保存済み
- フロントエンド: dist/ビルド成果物が存在するため、少なくとも1回はビルド確認済み

次回作業開始時は `cd backend && npm run dev` と `cd frontend && npm run dev` を起動し、教材登録→読み上げの一連動作を再確認してから着手するとよい。

### 設計上のポイント

- TTS処理を`textToSpeech(text, speaker)`という単一関数に分離しており、設計書§3の「将来の差し替え設計」（VOICEVOX→Google Cloud TTS）の方針に沿っている
- `materialsRepository.js`内のコメントで「JWT認証導入後、各関数に`userId`を渡して`WHERE user_id = ?`を足す想定」と明記されており、認証未実装を見越した設計になっている
- DBスキーマは`CREATE TABLE IF NOT EXISTS`で起動時に自動生成する方式。マイグレーションツールは未導入のため、テーブルを増やす際は`db/index.js`に追記していく運用と思われる

### 次回実装予定

1. PDF/Wordアップロード機能の実装（`multer`等でのファイル受け取り、`pdf-parse`/`mammoth`でのテキスト抽出、`materials`作成フローへの統合）
2. 上記が一区切りしたら、ユーザー登録・ログイン（JWT）に着手

---

## 更新履歴

- 2026-07-10: 初版作成。プロジェクト全体を解析し、設計書との差分を整理。
