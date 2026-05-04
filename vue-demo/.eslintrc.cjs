// eslint-plugin-vue のセキュリティ系ルール検証用
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  plugins: ['vue'],
  extends: ['eslint:recommended', 'plugin:vue/vue3-recommended'],
  rules: {
    // セキュリティ関連: v-html の使用箇所を可視化
    'vue/no-v-html': 'error',
    // href への javascript: プレフィックス検出はコアにはない
  },
};
