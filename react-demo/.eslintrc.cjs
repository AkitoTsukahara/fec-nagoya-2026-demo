// eslint-plugin-react のセキュリティ系ルール検証用
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parser: '@typescript-eslint/parser',
  plugins: ['react'],
  extends: ['eslint:recommended', 'plugin:react/recommended'],
  settings: { react: { version: 'detect' } },
  rules: {
    // セキュリティ関連: dangerouslySetInnerHTML の使用箇所を可視化
    'react/no-danger': 'error',
    'react/no-danger-with-children': 'error',
    // 他フレームワークと同様、href の javascript: URL を静的検出するルールはコアにはない
    // 必要なら eslint-plugin-jsx-a11y を追加して 'jsx-a11y/no-static-element-interactions' で補強
  },
};
