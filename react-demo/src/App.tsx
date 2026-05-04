import { useState } from 'react';
import { htmlPayloads, urlPayloads, dataPayloads, type Payload } from './payloads';

const styles = {
  page: { fontFamily: 'system-ui, sans-serif', maxWidth: 900, margin: '24px auto', padding: '0 16px', lineHeight: 1.6 },
  header: { borderBottom: '2px solid #149eca', paddingBottom: 8 },
  fwBadge: { background: '#149eca', color: 'white', padding: '2px 10px', borderRadius: 4, fontSize: 13, marginLeft: 8 },
  section: { marginTop: 32, padding: 16, border: '1px solid #ddd', borderRadius: 8 },
  h2: { marginTop: 0 },
  payload: { margin: '12px 0', padding: 12, background: '#f7f7f7', borderRadius: 4 },
  payloadCode: { fontFamily: 'monospace', fontSize: 13, color: '#c41a16', wordBreak: 'break-all' as const },
  result: { marginTop: 8, padding: 8, background: 'white', border: '1px dashed #aaa', borderRadius: 4 },
  note: { fontSize: 13, color: '#666', marginTop: 4 },
} as const;

function HtmlTestCase({ payload }: { payload: Payload }) {
  const [activated, setActivated] = useState(false);
  return (
    <div style={styles.payload}>
      <div><strong>{payload.id}:</strong> {payload.label}</div>
      <div style={styles.payloadCode}>{JSON.stringify(payload.value)}</div>
      <button onClick={() => setActivated(true)} disabled={activated}>
        {activated ? '挿入済み' : 'dangerouslySetInnerHTML で挿入'}
      </button>
      {activated && (
        <div style={styles.result}>
          <span style={styles.note}>↓ 描画結果</span>
          <div dangerouslySetInnerHTML={{ __html: payload.value }} />
        </div>
      )}
    </div>
  );
}

function UrlTestCase({ payload }: { payload: Payload }) {
  return (
    <div style={styles.payload}>
      <div><strong>{payload.id}:</strong> {payload.label}</div>
      <div style={styles.payloadCode}>{JSON.stringify(payload.value)}</div>
      <div style={styles.result}>
        <span style={styles.note}>↓ &lt;a href=動的値&gt; （クリック試験）</span>
        <div>
          <a href={payload.value}>クリックして動作確認</a>
        </div>
        <span style={styles.note}>
          ↑ React 19 では sanitizeURL によって href が
          <code> javascript:throw new Error(...) </code> に置換されるはずです
          （DevTools Elements で確認）
        </span>
      </div>
    </div>
  );
}

function DataUrlTestCase({ payload }: { payload: Payload }) {
  return (
    <div style={styles.payload}>
      <div><strong>{payload.id}:</strong> {payload.label}</div>
      <div style={styles.payloadCode}>{JSON.stringify(payload.value)}</div>
      <div style={styles.result}>
        <span style={styles.note}>↓ &lt;a href&gt; / &lt;iframe src&gt; / &lt;img src&gt; への適用</span>
        <div><a href={payload.value}>data URL リンク（クリックで実行）</a></div>
        <div style={{ marginTop: 8 }}>
          <iframe src={payload.value} title={payload.id} style={{ width: '100%', height: 60, border: '1px solid #ccc' }} />
        </div>
        {payload.id === 'data-2' && (
          <div style={{ marginTop: 8 }}>
            <img src={payload.value} alt={payload.id} style={{ maxWidth: 100 }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function App() {
  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1>
          XSS Behavior Demo
          <span style={styles.fwBadge}>React {/* バージョンは package.json と一致 */}</span>
        </h1>
        <p>3つのフレームワーク（React / Vue / Svelte）で同じペイロードを試して挙動の差を確認するためのデモ。</p>
        <p style={styles.note}>
          ⚠ アラートが頻繁に出るので、ブラウザで「このページのアラートを抑止」を有効にすると進めやすいです。
          DevTools の Console と Elements パネルを開いた状態で確認してください。
        </p>
      </header>

      <section style={styles.section}>
        <h2 style={styles.h2}>A. dangerouslySetInnerHTML（自動エスケープのバイパス）</h2>
        {htmlPayloads.map(p => <HtmlTestCase key={p.id} payload={p} />)}
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>B. javascript: URL（href への動的値設定）</h2>
        <p style={styles.note}>
          React 19 の <code>sanitizeURL</code> 正規表現でブロックされるかを確認します。
          ブロックされた場合、レンダリング後の DOM では href が
          <code> javascript:throw new Error(...) </code> に置換されています。
        </p>
        {urlPayloads.map(p => <UrlTestCase key={p.id} payload={p} />)}
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>C. data: URL（React 19 でもブロック対象外）</h2>
        <p style={styles.note}>
          React 19 の sanitizeURL は <code>javascript:</code> のみを対象とし、
          <code>data:</code> URL は素通しです。アプリ側でのバリデーションが必要なケース。
        </p>
        {dataPayloads.map(p => <DataUrlTestCase key={p.id} payload={p} />)}
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>D. 自動エスケープ（基準値）</h2>
        <p>下記の文字列は自動エスケープされ、HTMLとして解釈されないはずです。</p>
        <div style={styles.result}>
          <div>{'<script>alert("auto-escaped")</script>'}</div>
          <div>{'<img src="x" onerror="alert(1)">'}</div>
        </div>
      </section>
    </div>
  );
}
