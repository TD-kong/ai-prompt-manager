# 実装指示書：スマホファースト AIプロンプト管理ツール（Vite + React + TypeScript + Tailwind CSS + Supabase）

以下の全要件・アーキテクチャ・UI/UX・セキュリティ・静的ビルド仕様を厳密に満たす、本番品質の「AIプロンプト管理ツール（`ai-prompt-manager`）」の完全なソースコード一式および設定ファイル・DBマイグレーションSQLを生成してください。

---

## 1. プロジェクト概要と技術スタック

* **プロジェクト名（ディレクトリ・パッケージ名）**: `ai-prompt-manager`（スペースなし小文字英数字・ハイフン構成）
* **UI言語**: 日本語（UIラベル、プレースホルダー、バリデーションエラー、トースト通知、チュートリアルすべて自然な日本語で統一）
* **フロントエンド基盤**:
  * Vite + React 18+ + TypeScript（strict モード）
  * Tailwind CSS（`darkMode: 'class'` 設定）
  * アイコン: `lucide-react`（ローカルnpm依存としてバンドル、統一ストローク幅 `2px`。外部CDNフォント/アイコン禁止）
  * バックエンド/DB: `@supabase/supabase-js`（Supabase PostgreSQL + Supabase Auth + 任意 Realtime 購読）
* **ルーティング & 静的ビルド方針**:
  * `vite.config.ts` に `base: './'` を明示設定し、GitHub Pages 等のサブパス配下・ルート直下・ローカル静的サーバーのどこに `dist/` を配置してもアセット404や画面真っ白が発生しないようにすること。
  * URLパス依存のルーティングエラーを防ぐため、画面切替は **React 状態ベース（またはハッシュベース）** で完結させ、サーバーサイドのリライト設定を不要にすること。

---

## 2. ディレクトリ構成とモジュール境界

責務を明確に分離し、単一ファイルへの過剰集約を避けて以下の構成で出力すること。

```text
ai-prompt-manager/
├── index.html                        # FOUC防止インラインテーマスクリプト・メタタグ・日本語lang="ja"
├── package.json                      # 依存関係と build / preview スクリプト
├── tsconfig.json                     # strict: true のTypeScript設定
├── vite.config.ts                    # base: './' を含むVite設定
├── tailwind.config.js                # darkMode: 'class' 設定
├── postcss.config.js
├── .env.example                      # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY の雛形
├── README.md                         # セットアップ・Supabase SQL適用・静的ビルド検証手順
├── public/
│   ├── favicon.svg                   # ベクターファビコン
│   ├── apple-touch-icon.svg          # ホーム画面追加用アイコン
│   └── manifest.webmanifest          # PWA風ホーム画面登録マニフェスト（相対パスアイコン指定）
├── supabase/
│   └── schema.sql                    # prompts テーブル定義・トリガー・インデックス・RLSポリシー一式
└── src/
    ├── main.tsx
    ├── index.css                     # Tailwind directives + safe-area / 16px入力ズーム防止ユーティリティ
    ├── types/
    │   └── prompt.ts                 # Prompt, PromptDraft, ExportPayloadV1, SyncStatus, FilterState 型定義
    ├── lib/
    │   └── supabaseClient.ts         # 環境変数判定（未設定時は null を返しローカルデモモードへ自動フォールバック）
    ├── utils/
    │   ├── variableParser.ts         # 本文・システムプロンプトからの {{変数名}} 自動抽出・重複排除・置換処理
    │   ├── jsonIo.ts                 # schemaVersion: 1 エクスポート・インポート正規化・マイグレーション・日付ファイル名生成
    │   ├── dateFormat.ts             # ローカルタイム YYYY/MM/DD HH:mm 整形・相対時間・toLocaleString('ja-JP')
    │   ├── storageSafe.ts            # localStorage 安全ラッパー（QuotaExceededError 検知・圧縮フォールバック・URLスキーム検証）
    │   └── samplePrompts.ts          # 初回ワンタップ投入用の日本語サンプルプロンプト3件（{{変数}}付き）
    ├── services/
    │   └── promptService.ts          # Supabase CRUD / タイムアウト制御(10秒) / Last-Write-Wins同期 / ローカルモード抽象化
    ├── hooks/
    │   ├── useAuth.ts                # Supabase Auth（メールOTP/パスワード・Google OAuth任意・セッション期限検知）
    │   ├── usePrompts.ts             # 一覧取得・楽観的お気に入り切替・CRUD・コピー回数インクリメント・Realtime任意購読
    │   ├── useTheme.ts               # ライト / ダーク / システム連動の3モード切替・localStorage永続化
    │   ├── useToast.ts               # 操作フィードバック通知キュー
    │   └── useCrossTabSync.ts        # storage イベント監視による複数タブ間のテーマ・キャッシュ同期・編集中保護
    └── components/
        ├── common/
        │   ├── ToastContainer.tsx    # アクセシブルな通知トースト（role="status" / aria-live）
        │   ├── ConfirmDialog.tsx     # 削除確認・未保存離脱確認ダイアログ
        │   └── OfflineBanner.tsx     # オフライン状態・ローカルデモモード・セッション期限切れ再ログインバナー
        ├── layout/
        │   ├── Header.tsx            # ロゴ・同期ステータス・同期ボタン・テーマ切替・チュートリアル(?)・アカウント/設定ボタン
        │   └── BottomNavBar.tsx      # スマホ親指操作用の下部固定アクションバー（safe-area対応・新規作成・検索フォーカス・お気に入りフィルタ）
        ├── prompts/
        │   ├── SearchFilterBar.tsx   # デバウンス(150ms)横断検索・すべて/お気に入りタブ・横スクロールカテゴリチップ・複数タグAND/OR・並び替え・表示モード切替
        │   ├── PromptList.tsx        # useMemoフィルタ/ソート・50件ずつ段階表示・空状態（サンプル3件投入ボタン付き）
        │   ├── PromptCard.tsx        # カード表示（タイトル・カテゴリ・タグ・{{変数}}バッジ・2〜3行抜粋・コピー回数・即コピーボタン・お気に入り★）
        │   └── PromptCompactRow.tsx  # コンパクトリスト表示（1行高密度：タイトル・カテゴリ・変数数・ワンタップコピー）
        └── modals/
            ├── PromptExecuteSheet.tsx # 【最重要】タップで開く実行・変数入力ボトムシート（モバイル）/ 中央モーダル（PC）。{{変数}}自動入力フォーム・リアルタイムプレビュー・下部固定「変数を埋めてコピー」「原文のままコピー」・編集ボタン
            ├── PromptEditorModal.tsx  # 新規作成・編集モーダル（タイトル・カテゴリ・タグ・システムプロンプト[任意]・本文・メモ・{{変数}}検出プレビュー・localStorage自動下書き退避・未保存離脱ガード）
            ├── AuthModal.tsx          # Supabaseログイン/新規登録モーダル（未設定時はローカルデモモード説明表示）
            ├── DataSettingsModal.tsx  # JSONエクスポート・インポート（マージ / 全置換選択）・Realtime同期ON/OFF切替
            └── TutorialModal.tsx      # ステップ形式の使い方ガイド（初回案内＆ヘッダー?アイコンからいつでも再表示）
```

---

## 3. データモデルと Supabase SQL スキーマ

### 3.1 TypeScript 型定義（`src/types/prompt.ts`）

```ts
export interface Prompt {
  id: string;                 // UUID v4
  user_id: string | null;     // ローカルデモ時は null
  title: string;              // 必須（1〜120文字）
  content: string;            // プロンプト本文（必須、{{variable}} 構文対応）
  system_prompt: string;      // システムプロンプト（任意、空文字可）
  category: string;           // カテゴリ（例: "ライティング", "コーディング", "企画・分析", "翻訳・要約", "その他"）
  tags: string[];             // タグ配列
  memo: string;               // 使い方メモ・出力例（任意）
  is_favorite: boolean;       // お気に入りフラグ
  use_count: number;          // コピー実行回数
  created_at: string;         // ISO 8601 UTC文字列
  updated_at: string;         // ISO 8601 UTC文字列（Last-Write-Wins判定基準）
}

export interface ExportPayloadV1 {
  schemaVersion: 1;
  appName: 'ai-prompt-manager';
  exportedAt: string;         // ISO 8601
  prompts: Prompt[];
}
```

### 3.2 Supabase マイグレーション（`supabase/schema.sql`）

以下をそのまま Supabase SQL Editor で実行可能な完全な SQL として同梱すること：
* `public.prompts` テーブル作成（`id uuid primary key default gen_random_uuid()`, `user_id uuid references auth.users(id) on delete cascade not null`, `title text not null`, `content text not null`, `system_prompt text not null default ''`, `category text not null default 'その他'`, `tags text[] not null default '{}'`, `memo text not null default ''`, `is_favorite boolean not null default false`, `use_count integer not null default 0`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`）。
* `updated_at` 自動更新トリガー関数。
* `user_id` および `updated_at desc` へのインデックス。
* `alter table public.prompts enable row level security;` および `auth.uid() = user_id` を条件とする `SELECT`, `INSERT`, `UPDATE`, `DELETE` の 4 つの RLS ポリシー。

---

## 4. コア機能・UX・操作フロー詳細

1. **変数検出・実行・コピー体験（`PromptExecuteSheet.tsx` & `variableParser.ts`）**:
   * 一覧のカード／行をタップすると、誤編集を防ぐため編集画面ではなく **「実行・変数入力シート」** を開く（モバイル幅 `< 768px` では下からせり上がるボトムシート、PC幅 `>= 768px` では中央モーダル）。
   * 本文およびシステムプロンプト内の `\{\{\s*([^{}]+?)\s*\}\}` を正規表現で抽出し、出現順・重複排除して入力フォームを動的生成する。
   * 変数入力欄に値を入力すると、プレビュー領域がリアルタイムに置換結果を表示する。未入力の変数はプレビュー上でハイライト表示する。
   * シート下部に固定フッターを配置し、**「変数を埋めてコピー」**（システムプロンプトがある場合は結合または個別コピー切替対応）と **「原文のままコピー」** の2ボタンを常時アクセス可能にする。コピー成功時はクリップボードへ書き込み、`use_count` をインクリメントし、日本語トースト（「クリップボードにコピーしました」）を表示する。
2. **新規作成・編集と下書き保護（`PromptEditorModal.tsx`）**:
   * 入力中にブラウザがバックグラウンド落ちしても内容が消えないよう、編集中データを `localStorage` に自動下書き保存する（保存完了・破棄時にクリア）。
   * フォーム変更ありの状態で閉じる操作をした場合、`ConfirmDialog` で破棄確認を行う。
3. **検索・絞り込み・並び替え・表示モード切替**:
   * 検索バーは `150ms` デバウンスで `title` / `content` / `memo` / `tags` を横断部分一致検索する。
   * 「すべて / お気に入り」タブ、横スクロール可能なカテゴリチップ、タグの複数選択（AND / OR 切替）、並び替え（更新日時順・作成日時順・使用回数順・タイトル順）、表示モード切替（「カード表示」/「コンパクトリスト表示」を `localStorage` 永続化）を実装する。
   * フィルタ・ソート計算は `useMemo` でメモ化し、初期表示は 50 件ずつ「さらに表示」ボタンで段階レンダリングする。
4. **同期・オフライン・ローカルデモフォールバック**:
   * `VITE_SUPABASE_URL` または `VITE_SUPABASE_ANON_KEY` が未設定の場合でもアプリをクラッシュさせず、**「ローカルデモモード（ブラウザ内保存）」** として全機能（CRUD・変数展開・JSON入出力・サンプル投入）を動作させる。
   * Supabase 接続時は起動時・タブ復帰時（`visibilitychange`）・手動同期ボタンで最新データを取得し、`updated_at` 比較による Last-Write-Wins で `localStorage` キャッシュとマージする。
   * お気に入り（★）切替は楽観的更新で即座に反映（失敗時ロールバック）、作成・編集・削除は通信完了後に確定反映し、通信タイムアウト（10秒）やエラー時は日本語エラーと「再試行」導線を提示する。
   * 任意ON/OFF可能な Supabase Realtime 購読を提供する。
5. **複数タブ同期（`useCrossTabSync.ts`）**:
   * `window.addEventListener('storage', ...)` で他タブのキャッシュ更新・テーマ変更を即時反映する。ただし、現在 `PromptEditorModal` で編集中のタブではフォーム内容を上書きせず「他のタブでデータが更新されました」バナーを表示して保護する。
6. **JSON エクスポート / インポート（`jsonIo.ts`）**:
   * エクスポート時は常にローカル日時入りの衝突回避ファイル名 `ai-prompt-manager-YYYYMMDD-HHMMSS.json` でダウンロードする（カスタムファイル名接頭辞入力も任意対応）。
   * インポート時は `schemaVersion` 検証と正規化（欠損フィールドのデフォルト値補完・型サニタイズ）を行った上で、**「マージ（ID一致は新しい方を優先・新規は追加）」** と **「全置換（既存データのバックアップ推奨確認付き）」** を選択して取り込めるようにする。

---

## 5. スマホファースト UI/UX・アクセシビリティ・セキュリティ基準

* **モバイルビューポート & タッチ操作**:
  * ルートコンテナに `min-h-[100dvh]` を使用し、横スクロールを完全禁止（`overflow-x-hidden`、長文やURLは `break-words` で折り返し）。
  * すべてのボタン・チップ・アイコンのタップ領域は最小 `44px × 44px` を確保する。
  * 下部固定バーおよびボトムシートフッターには `pb-[env(safe-area-inset-bottom)]` を適用する。
  * すべての `<input>`, `<textarea>`, `<select>` はモバイルブラウザの自動ズームを防ぐため `text-base`（`16px` 以上）を設定する。
* **ダークモード & FOUC 防止**:
  * 「ライト / ダーク / システム連動」の 3 モード切替を実装し、`index.html` の `<head>` 内インラインスクリプトで React マウント前に `document.documentElement.classList.toggle('dark', ...)` を実行して初期ロード時の白フラッシュを防止する。
* **アクセシビリティ & キーボードショートカット**:
  * すべてのアイコンボタンに日本語の `aria-label` を付与する。
  * モーダル／ボトムシートには `role="dialog"`, `aria-modal="true"`, `Esc` キー閉鎖、フォーカストラップを実装する。
  * PC 操作向けに `/` キーで検索バーフォーカス、`Ctrl/Cmd + Enter` でフォーム保存、`Esc` でモーダル閉鎖をサポートする。
* **セキュリティ & ストレージ耐性**:
  * `dangerouslySetInnerHTML` は一切使用せず、React の標準テキストエスケープ描画のみを使用する。
  * リンク出力が必要な場合は `http:` / `https:` プロトコルのみを許可するサニタイズ関数を通し、`javascript:` 等を遮断する。
  * クライアントコード内では `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` のみを使用し、`service_role` キーは一切含めない。
  * `localStorage` 書き込み時は必ず `try-catch` で `QuotaExceededError` を捕捉し、容量超過時は古いキャッシュ整理を試行したうえで日本語警告トースト（JSONバックアップ推奨）を表示する。

---

## 6. 出力フォーマットと完了基準

1. 上記ディレクトリ構成に従い、**省略（`// ... 既存のコード` 等）を一切行わず、すべてのファイルについてそのままビルド・実行可能な完全なコード** を出力すること。
2. 出力の最後に、`npm install` → `npm run build`（`dist/` 静的ファイル出力）→ `npm run preview` による動作確認および GitHub Pages / 静的ホスティングへのデプロイ確認手順を簡潔にまとめること。