# ai-prompt-manager

スマホファーストのAIプロンプト管理ツールです。Vite + React 18 + TypeScript + Tailwind CSS + Supabaseで構成されています。Supabase環境変数がない場合はブラウザ内のローカルデモモードで動作します。

## セットアップ

```bash
npm install
cp .env.example .env
# Supabaseを使う場合は .env にURLと anon keyを設定
npm run dev
```

## Supabase設定

1. Supabaseプロジェクトを作成します。
2. SQL Editorで `supabase/schema.sql` を実行します。
3. Project Settings > API から Project URL と anon/public key を `.env` に設定します。
4. 認証設定でメールOTPまたはパスワード認証を有効にします。Google OAuthを使う場合はSupabase側でプロバイダ設定も必要です。

クライアントには anon key のみを設定してください。service_role keyは絶対に配置しないでください。RLSが有効で、ユーザーごとにデータが分離されます。

## ビルドと静的配信確認

```bash
npm install
npm run build
npm run preview
```

`dist/` を静的ホスティングに配置できます。`vite.config.ts` は `base: './'` なのでサブパス配下にも配置できます。GitHub Pagesではリポジトリの Pages 設定で `dist/` を公開対象にしてください。ルーティングはReact stateで管理し、サーバー側rewriteは不要です。

## 主な操作

- カードを押すと実行シート、編集ボタンから編集モーダルを開きます。
- `{{変数名}}` は本文・システムプロンプトから自動抽出されます。
- `/` で検索、`Ctrl/Cmd + Enter` で編集中の保存、`Esc` でダイアログを閉じます。
- JSON設定からデータのエクスポート・インポートができます。
- 初期データがない場合はサンプルを追加できます。

## 注意

このアプリはブラウザのlocalStorageをローカルキャッシュとして使います。重要データは定期的にJSONエクスポートしてください。Supabase同期は認証ユーザーのデータを対象とし、ローカルデモデータを自動的にクラウドへ移行する場合はログイン後にJSONエクスポート/インポートを利用してください。
