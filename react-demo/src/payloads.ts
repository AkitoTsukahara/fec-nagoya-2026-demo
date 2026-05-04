// 検証ペイロード定義（3フレームワーク共通）

export type PayloadCategory = 'html' | 'url' | 'data';

export interface Payload {
  id: string;
  category: PayloadCategory;
  label: string;
  value: string;
  expectedReact19?: string;
  expectedVue?: string;
  expectedSvelte?: string;
}

// A. dangerouslySetInnerHTML / v-html / {@html} 経由のHTML挿入
export const htmlPayloads: Payload[] = [
  {
    id: 'html-1',
    category: 'html',
    label: '太字HTMLを描画',
    value: '<strong>太字</strong>',
  },
  {
    id: 'html-2',
    category: 'html',
    label: '<script>挿入（innerHTML経由なので実行されないはず）',
    value: '<script>alert("XSS via script")</script>',
  },
  {
    id: 'html-3',
    category: 'html',
    label: '<img onerror>挿入（実行されるはず）',
    value: '<img src="x" onerror="alert(\'XSS via onerror\')">',
  },
  {
    id: 'html-4',
    category: 'html',
    label: 'SVG内<script>挿入',
    value: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert("XSS via svg")</script></svg>',
  },
  {
    id: 'html-5',
    category: 'html',
    label: 'javascript: URL付きリンク挿入',
    value: '<a href="javascript:alert(\'XSS via inline href\')">click me</a>',
  },
];

// B. javascript: URL（href）
export const urlPayloads: Payload[] = [
  {
    id: 'url-1',
    category: 'url',
    label: 'シンプル: javascript:alert(1)',
    value: 'javascript:alert(1)',
  },
  {
    id: 'url-2',
    category: 'url',
    label: '大文字小文字混在: JaVaScRiPt:alert(1)',
    value: 'JaVaScRiPt:alert(1)',
  },
  {
    id: 'url-3',
    category: 'url',
    label: '改行挟み込み: java\\nscript:alert(1)',
    value: 'java\nscript:alert(1)',
  },
  {
    id: 'url-4',
    category: 'url',
    label: 'タブ挟み込み: java\\tscript:alert(1)',
    value: 'java\tscript:alert(1)',
  },
  {
    id: 'url-5',
    category: 'url',
    label: 'CR挟み込み: java\\rscript:alert(1)',
    value: 'java\rscript:alert(1)',
  },
  {
    id: 'url-6',
    category: 'url',
    label: '制御文字 \\u0000 + javascript:',
    value: '\u0000javascript:alert(1)',
  },
  {
    id: 'url-7',
    category: 'url',
    label: 'URLエンコード: %6Aavascript:alert(1)',
    value: '%6Aavascript:alert(1)',
  },
  {
    id: 'url-8',
    category: 'url',
    label: 'HTMLエンティティ: &#0000106;avascript:alert(1)',
    value: '&#0000106;avascript:alert(1)',
  },
];

// C. data: URL
export const dataPayloads: Payload[] = [
  {
    id: 'data-1',
    category: 'data',
    label: 'data:text/html による HTML 注入（クリックで実行）',
    value: 'data:text/html,<script>alert("XSS via data:text/html")</script>',
  },
  {
    id: 'data-2',
    category: 'data',
    label: 'data:image/svg+xml による SVG XSS',
    value: 'data:image/svg+xml,<svg onload="alert(\'XSS via data svg\')" xmlns="http://www.w3.org/2000/svg"></svg>',
  },
];

export const allPayloads = [...htmlPayloads, ...urlPayloads, ...dataPayloads];
