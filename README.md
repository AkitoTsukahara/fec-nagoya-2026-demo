# fec-nagoya-2026-demo

フロントエンドカンファレンス名古屋 2026「ソースコードで比較する React / Vue / Svelte のセキュリティ実装と設計思想」のデモコード。

3つのフレームワークで同じ XSS 攻撃ペイロードを試して、振る舞いの違いを目視で確認できます。

## 動作環境

- Node.js 20+ / npm 10+
- 検証バージョン（2026/04/18 時点最新）：
  - React 19.2.5 / react-dom 19.2.5
  - Vue 3.5.32
  - Svelte 5.55.4

## セットアップ

各ディレクトリで個別にセットアップしてください。

```bash
cd react-demo  && npm install && npm run dev   # http://localhost:5173
cd vue-demo    && npm install && npm run dev   # http://localhost:5174
cd svelte-demo && npm install && npm run dev   # http://localhost:5175
```

3つを同時に立ち上げて画面を並べると、振る舞いの違いが一目で分かります。

## 検証ペイロード一覧

3つのデモアプリで同一の `payloads.ts` / `payloads.js` を使っています。各ペイロードは以下のシナリオに分類されます。

### A. dangerouslySetInnerHTML / v-html / {@html}

| ID | ペイロード | 期待される挙動 |
|---|---|---|
| html-1 | `<strong>太字</strong>` | 太字レンダリング |
| html-2 | `<script>alert("XSS")</script>` | innerHTML 経由なので **`<script>` は実行されない**（HTML仕様）|
| html-3 | `<img src="x" onerror="alert('XSS')">` | **`onerror` 発火** → アラート |
| html-4 | `<svg><script>alert("XSS")</script></svg>` | ブラウザにより挙動差あり |
| html-5 | `<a href="javascript:alert(1)">click</a>` | 静的にはクリックで実行 |

### B. javascript: URL（href）

| ID | ペイロード | React 19 | Vue 3.5 | Svelte 5 |
|---|---|---|---|---|
| url-1 | `javascript:alert(1)` | ブロック | 実行 | 実行 |
| url-2 | `JaVaScRiPt:alert(1)` | ブロック | 実行 | 実行 |
| url-3 | `java\nscript:alert(1)` | ブロック | 実行 | 実行 |
| url-4 | `java\tscript:alert(1)` | ブロック | 実行 | 実行 |
| url-5 | `java\rscript:alert(1)` | ブロック | 実行 | 実行 |
| url-6 | `\u0000javascript:alert(1)` | ブロック | 実行 | 実行 |
| url-7 | `%6Aavascript:alert(1)` | 通る（URLエンコード） | 通る | 通る |
| url-8 | `&#0000106;avascript:alert(1)` | 通る（HTMLエンティティ）| 通る | 通る |

### C. data: URL（全FW共通で警戒）

| ID | ペイロード | 期待 |
|---|---|---|
| data-1 | `data:text/html,<script>alert(1)</script>` | `<a href>` 経由のクリックで実行 |
| data-2 | `data:image/svg+xml,<svg onload="alert(1)" xmlns="http://www.w3.org/2000/svg"></svg>` | `<img src>` で実行のリスク |

### D. その他

| ID | ペイロード | 用途 |
|---|---|---|
| html-onerror-direct | direct event handler | エスケープ動作の確認 |

## 検証手順

1. 各デモを起動
2. 各タブで「同じペイロードを試す」ボタンを順にクリック
3. アラートが出るか / 出ないかを記録
4. ブラウザの DevTools コンソールでも警告メッセージを確認
   - React 18 vs 19 の違い
   - Svelte の `a11y_invalid_attribute` 警告
5. ブラウザの DevTools Elements タブで、レンダリング後の DOM を確認
   - React 19 の場合、`href="javascript:throw new Error(...)"` に置換されているはず
   - Vue / Svelte は元の値がそのまま設定されているはず

## React 18 との比較を取るには

React 18 の挙動を確認するには、`react-demo/package.json` の React バージョンを `^18.3.1` に固定して、再度 `npm install` してください。

```json
"dependencies": {
  "react": "^18.3.1",
  "react-dom": "^18.3.1"
}
```

開発モードで javascript: URL を渡すと console に警告が出ますが、本番ビルド (`npm run build && npm run preview`) では警告なく実行されます。

## ESLint ルールの動作確認

各デモには ESLint 設定例も含めています：
- `react-demo/.eslintrc.cjs` — `eslint-plugin-react/no-danger`
- `vue-demo/.eslintrc.cjs` — `eslint-plugin-vue/no-v-html`
- `svelte-demo/.eslintrc.cjs` — `eslint-plugin-svelte/no-at-html-tags`

`npm run lint` で動作確認できます。

## 既知の制限

- これは **検証用デモ**であり、実プロジェクトでの利用は想定していません
- アラートが大量に出るので、ブラウザの「このページのアラートを抑止」を有効にすると進めやすいです
- Trusted Types の設定や CSP ヘッダの検証は別途やる必要あり

## 参考資料

- React: https://react.dev/reference/react-dom/components/common#applying-css-styles
- Vue Security: https://vuejs.org/guide/best-practices/security
- Svelte: https://svelte.dev/blog/cves-affecting-the-svelte-ecosystem
- 元記事: https://zenn.dev/akito_tsukahara/articles/1d15cb875b0f82
