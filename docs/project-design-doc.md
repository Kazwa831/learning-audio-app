# 学習用音声読み上げアプリ 設計書

## 1. プロジェクト概要

### 背景・課題
Audibleで基本情報技術者試験やAI・プログラミングに関する教材を音声で学習しようとしたが、該当ジャンルの教材が乏しい。小説などのエンタメ系は充実しているが、学習用途には向いていない。ITやAI分野はX、YouTube、noteなど文字ベースの情報発信が中心であり、これらを音声化して「いつでもどこでも学習できる」環境を作りたい。

### 目的
自分が学習したいテキスト(基本情報技術者試験の教材、学習ノートなど)をアップロード・入力し、AI音声で読み上げて聴くことができるWebアプリを開発する。

### 将来的なビジョン(ロードマップ)
本プロジェクトは以下の4フェーズで段階的に拡張していく。

| フェーズ | 内容 | 時期目安 |
|---|---|---|
| フェーズ1(本設計書の対象) | Webアプリ MVP開発 | 〜1ヶ月 |
| フェーズ2 | Google Cloud TTSへの切り替え、UI改善、本番デプロイ | 就活と並行 |
| フェーズ3 | React Native化、バックグラウンド再生、ナビ音声との割り込み制御(音声ダッキング) | 就職後〜将来 |
| フェーズ4 | X/YouTube等外部サービス連携(利用規約を精査した上で慎重に検討) | 将来 |

---

## 2. フェーズ1(MVP)機能要件

1. ユーザー登録・ログイン(JWT認証)
2. 教材登録
   - テキストを直接入力
   - PDF/Wordファイルをアップロードし、自動でテキスト抽出
3. 教材一覧表示(ログインユーザーごとに表示)
4. 読み上げ再生
   - VOICEVOX(ローカルAPIサーバー)でテキストを音声に変換
   - 再生・停止・シークバー操作
5. プレイリスト機能(複数教材をまとめて管理)
6. 視聴履歴(いつ・どこまで聴いたかを記録)
7. お気に入り登録

---

## 3. 技術スタック

| 分類 | 技術 | 理由 |
|---|---|---|
| フロントエンド | React + Tailwind CSS | 求人需要が高く、UI実装の学習効率が良い |
| バックエンド | Node.js + Express | フロントと同じ言語(JS)で完結でき、学習コストが低い |
| DB(開発時) | SQLite | セットアップ不要ですぐ使える |
| 認証 | JWT(自作) | 認証の仕組みを理解し実装経験を積むため |
| ファイル処理 | pdf-parse(PDF)、mammoth(Word) | テキスト抽出用の定番npmパッケージ |
| TTS(読み上げ) | VOICEVOX(ローカルAPI) | 無料・クレカ登録不要・商用利用可・日本語特化 |

### 将来の差し替え設計について
TTS処理は `textToSpeech(text)` のような関数に分離して実装し、VOICEVOXからGoogle Cloud TTSへの切り替えが容易な設計にする(疎結合設計)。

---

## 4. データベース設計

```
users
  id             INTEGER PRIMARY KEY
  email          TEXT UNIQUE NOT NULL
  password_hash  TEXT NOT NULL
  created_at     DATETIME

materials
  id             INTEGER PRIMARY KEY
  user_id        INTEGER (FK -> users.id)
  title          TEXT
  content_text   TEXT
  source_type    TEXT  -- 'text' / 'pdf' / 'docx'
  created_at     DATETIME

audio_cache
  id             INTEGER PRIMARY KEY
  material_id    INTEGER (FK -> materials.id)
  audio_file_path TEXT
  created_at     DATETIME

playlists
  id             INTEGER PRIMARY KEY
  user_id        INTEGER (FK -> users.id)
  name           TEXT
  created_at     DATETIME

playlist_items
  id             INTEGER PRIMARY KEY
  playlist_id    INTEGER (FK -> playlists.id)
  material_id    INTEGER (FK -> materials.id)
  order          INTEGER

history
  id             INTEGER PRIMARY KEY
  user_id        INTEGER (FK -> users.id)
  material_id    INTEGER (FK -> materials.id)
  played_at      DATETIME
  position_seconds INTEGER

favorites
  id             INTEGER PRIMARY KEY
  user_id        INTEGER (FK -> users.id)
  material_id    INTEGER (FK -> materials.id)
```

---

## 5. 実装の進め方(推奨順序)

未経験者が挫折せず進めるため、「核となる機能」から着手し、小さく動くものを積み上げる。

1. **最小の核を作る**: 認証なしで「テキスト入力 → VOICEVOXで読み上げ」だけを動かす
2. PDF/Wordアップロード機能を追加
3. ログイン機能(JWT)を追加し、教材をユーザーに紐付け
4. プレイリスト機能を追加
5. 視聴履歴・お気に入り機能を追加
6. UI調整・デプロイ

---

## 6. スコープ外(今回は実装しない)

以下は魅力的な機能だが、法的リスクまたは技術的難易度が高いため、フェーズ1では対象外とする。ポートフォリオのREADMEには「今後の展望」として明記する。

- **バックグラウンド再生・ナビ音声との割り込み制御**: ネイティブアプリ(React Native等)でないと実現が難しいため、フェーズ3で対応。
- **X投稿の読み上げ**: X APIの無料枠が厳しく、スクレイピングは規約違反リスクがあるため対象外。
- **YouTube字幕の読み上げ**: 非公式手段での字幕取得は規約上グレーゾーンのため、公式APIの利用可否を精査するまで対象外。

---

## 7. 環境構築手順(初めての場合)

以下を順番にインストール・設定する。

### 7-1. Node.jsのインストール
1. https://nodejs.org にアクセスし、LTS版をダウンロード・インストール
2. インストール確認(ターミナルで実行):
   ```
   node -v
   npm -v
   ```
   バージョン番号が表示されればOK

### 7-2. Gitのインストール・設定
1. https://git-scm.com からダウンロード・インストール
2. ターミナルで初期設定:
   ```
   git config --global user.name "あなたの名前"
   git config --global user.email "あなたのメールアドレス"
   ```
3. GitHubアカウントを作成(まだの場合): https://github.com

### 7-3. VSCode拡張機能(すでにVSCodeは導入済みとのことなので拡張機能のみ)
以下を「拡張機能」タブから検索してインストールすると開発が楽になる。
- ESLint(コードの誤りを検知)
- Prettier(コード整形)
- SQLite Viewer(DBの中身を確認できる)
- Thunder Client(API動作確認、Postmanの軽量版)

### 7-4. VOICEVOXのインストール
1. https://voicevox.hiroshiba.jp からダウンロード・インストール
2. アプリを起動しておくとローカルでAPIサーバー(デフォルト: `http://localhost:50021`)が立ち上がる
3. 起動確認:ブラウザで `http://localhost:50021/docs` にアクセスし、API仕様ページが表示されればOK

### 7-5. プロジェクトの雛形作成(Claude Codeに依頼する内容)
Claude Codeを使う際は、まず以下のような依頼から始めるとスムーズ。

> 「Node.js + ExpressでバックエンドAPI、React + Tailwind CSSでフロントエンドのプロジェクト雛形を作成してください。DBはSQLiteを使い、上記の設計書(project-design-doc.md)の内容に沿って進めてください。」

雛形ができたら、機能ごとに小さく依頼を分けて進めるとトークン消費を抑えやすい(例:「認証機能だけ実装して」→動作確認→「次に教材登録機能を実装して」)。

---

## 8. ポートフォリオ・面接向けメモ

- **開発動機**: Audibleに学習向け教材(IT/AI分野)がない課題感から着想
- **技術選定理由**: 就職市場での需要と学習コストのバランスを考慮しJS(Node.js/React)を選定
- **設計上の工夫**: TTS部分を関数として分離し、将来的にVOICEVOX→Google Cloud TTSへの差し替えが容易な設計にした
- **今後の展望**: ネイティブアプリ化によるバックグラウンド再生対応、外部サービス連携(規約精査の上で)
