<script lang="ts">
  import { htmlPayloads, urlPayloads, dataPayloads } from './payloads';

  let activatedHtmlIds: Set<string> = $state(new Set());

  function activate(id: string) {
    activatedHtmlIds = new Set([...activatedHtmlIds, id]);
  }
</script>

<div class="page">
  <header>
    <h1>
      XSS Behavior Demo
      <span class="badge">Svelte 5</span>
    </h1>
    <p>3つのフレームワーク（React / Vue / Svelte）で同じペイロードを試して挙動の差を確認するためのデモ。</p>
    <p class="note">
      ⚠ アラートが頻繁に出るので、ブラウザで「このページのアラートを抑止」を有効にすると進めやすいです。
    </p>
    <p class="note">
      📝 動的な値の場合、Svelte コンパイラの a11y_invalid_attribute 警告は出ません。
      静的な javascript: URL を src に書いた場合のみ警告されます。
    </p>
  </header>

  <section>
    <h2>A. {`{@html ...}`}（自動エスケープのバイパス）</h2>
    {#each htmlPayloads as payload (payload.id)}
      <div class="payload">
        <div><strong>{payload.id}:</strong> {payload.label}</div>
        <div class="payload-code">{JSON.stringify(payload.value)}</div>
        <button onclick={() => activate(payload.id)} disabled={activatedHtmlIds.has(payload.id)}>
          {activatedHtmlIds.has(payload.id) ? '挿入済み' : '{@html} で挿入'}
        </button>
        {#if activatedHtmlIds.has(payload.id)}
          <div class="result">
            <span class="note">↓ 描画結果</span>
            <div>
              {@html payload.value}
            </div>
          </div>
        {/if}
      </div>
    {/each}
  </section>

  <section>
    <h2>B. javascript: URL（href への動的バインド）</h2>
    <p class="note">
      Svelte は <code>setAttribute</code> でそのまま属性を設定するため、javascript: URL もそのまま動作します。
      DevTools の Elements で href の値がそのまま入っていることを確認してください。
    </p>
    {#each urlPayloads as payload (payload.id)}
      <div class="payload">
        <div><strong>{payload.id}:</strong> {payload.label}</div>
        <div class="payload-code">{JSON.stringify(payload.value)}</div>
        <div class="result">
          <span class="note">↓ &lt;a href=動的値&gt; （クリック試験）</span>
          <div><a href={payload.value}>クリックして動作確認</a></div>
        </div>
      </div>
    {/each}
  </section>

  <section>
    <h2>C. data: URL</h2>
    {#each dataPayloads as payload (payload.id)}
      <div class="payload">
        <div><strong>{payload.id}:</strong> {payload.label}</div>
        <div class="payload-code">{JSON.stringify(payload.value)}</div>
        <div class="result">
          <div><a href={payload.value}>data URL リンク（クリックで実行）</a></div>
          <div style="margin-top: 8px;">
            <iframe src={payload.value} title={payload.id} style="width: 100%; height: 60px; border: 1px solid #ccc;"></iframe>
          </div>
          {#if payload.id === 'data-2'}
            <div style="margin-top: 8px;">
              <img src={payload.value} alt={payload.id} style="max-width: 100px;" />
            </div>
          {/if}
        </div>
      </div>
    {/each}
  </section>

  <section>
    <h2>D. 自動エスケープ（基準値）</h2>
    <p>下記の文字列は自動エスケープされ、HTMLとして解釈されないはずです。</p>
    <div class="result">
      <div>{'<script>alert("auto-escaped")</script>'}</div>
      <div>{'<img src="x" onerror="alert(1)">'}</div>
    </div>
  </section>
</div>

<style>
  .page {
    font-family: system-ui, sans-serif;
    max-width: 900px;
    margin: 24px auto;
    padding: 0 16px;
    line-height: 1.6;
  }
  header {
    border-bottom: 2px solid #ff3e00;
    padding-bottom: 8px;
  }
  .badge {
    background: #ff3e00;
    color: white;
    padding: 2px 10px;
    border-radius: 4px;
    font-size: 13px;
    margin-left: 8px;
  }
  section {
    margin-top: 32px;
    padding: 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
  }
  h2 {
    margin-top: 0;
  }
  .payload {
    margin: 12px 0;
    padding: 12px;
    background: #f7f7f7;
    border-radius: 4px;
  }
  .payload-code {
    font-family: monospace;
    font-size: 13px;
    color: #c41a16;
    word-break: break-all;
  }
  .result {
    margin-top: 8px;
    padding: 8px;
    background: white;
    border: 1px dashed #aaa;
    border-radius: 4px;
  }
  .note {
    font-size: 13px;
    color: #666;
    margin-top: 4px;
    display: block;
  }
</style>
