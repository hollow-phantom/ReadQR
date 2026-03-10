# CLAUDE.md

このファイルは、リポジトリ内のコードを扱う Claude Code (claude.ai/code) へのガイダンスを提供します。

## コマンド

```bash
npm run dev      # 開発サーバー起動（http://localhost:5173、WSL/コンテナからもアクセス可）
npm run build    # tsc で型チェック後、Vite でバンドル
npm run lint     # ESLint 実行
npm run preview  # プロダクションビルドをローカルでプレビュー
```

テストフレームワークは未設定。

## アーキテクチャ

React 19 + TypeScript + Vite 製の QR コードリーダーアプリ「ReadQR」。現在は開発初期段階で `src/App.tsx` はデフォルトの Vite スキャフォールドのまま。

- エントリーポイント: `src/main.tsx` → `src/App.tsx`
- スタイル: プレーン CSS（`src/App.css`、`src/index.css`）
- Vite は `host: true`、`strictPort: true`、ポート 5173 で設定されており、WSL/コンテナ外からも開発サーバーにアクセス可能。
- TypeScript の設定は `tsconfig.json`（ルート）、`tsconfig.app.json`（src 用）、`tsconfig.node.json`（vite config 用）に分割。
