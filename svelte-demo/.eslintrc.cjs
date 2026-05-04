// eslint-plugin-svelte のセキュリティ系ルール検証用
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parser: '@typescript-eslint/parser',
  plugins: ['svelte'],
  extends: ['eslint:recommended', 'plugin:svelte/recommended'],
  overrides: [
    {
      files: ['*.svelte'],
      parser: 'svelte-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
      },
    },
  ],
  rules: {
    // セキュリティ関連: {@html} の使用箇所を可視化
    'svelte/no-at-html-tags': 'error',
    // 静的なjavascript: URLは別途警告（コンパイラが a11y_invalid_attribute を出す）
  },
};
