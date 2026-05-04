<script setup lang="ts">
import { ref } from 'vue';
import { htmlPayloads, urlPayloads, dataPayloads, type Payload } from './payloads';

const activatedHtmlIds = ref(new Set<string>());

function activate(id: string) {
  activatedHtmlIds.value = new Set([...activatedHtmlIds.value, id]);
}
</script>

<template>
  <div class="page">
    <header>
      <h1>
        XSS Behavior Demo
        <span class="badge">Vue 3.5</span>
      </h1>
      <p>3つのフレームワーク（React / Vue / Svelte）で同じペイロードを試して挙動の差を確認するためのデモ。</p>
      <p class="note">
        ⚠ アラートが頻繁に出るので、ブラウザで「このページのアラートを抑止」を有効にすると進めやすいです。
      </p>
    </header>

    <section>
      <h2>A. v-html（自動エスケープのバイパス）</h2>
      <div v-for="payload in htmlPayloads" :key="payload.id" class="payload">
        <div><strong>{{ payload.id }}:</strong> {{ payload.label }}</div>
        <div class="payload-code">{{ JSON.stringify(payload.value) }}</div>
        <button @click="activate(payload.id)" :disabled="activatedHtmlIds.has(payload.id)">
          {{ activatedHtmlIds.has(payload.id) ? '挿入済み' : 'v-html で挿入' }}
        </button>
        <div v-if="activatedHtmlIds.has(payload.id)" class="result">
          <span class="note">↓ 描画結果</span>
          <div v-html="payload.value"></div>
        </div>
      </div>
    </section>

    <section>
      <h2>B. javascript: URL（:href への動的バインド）</h2>
      <p class="note">
        Vue は <code>setAttribute</code> でそのまま属性を設定するため、javascript: URL もそのまま動作します。
        DevTools の Elements で href の値がそのまま入っていることを確認してください。
      </p>
      <div v-for="payload in urlPayloads" :key="payload.id" class="payload">
        <div><strong>{{ payload.id }}:</strong> {{ payload.label }}</div>
        <div class="payload-code">{{ JSON.stringify(payload.value) }}</div>
        <div class="result">
          <span class="note">↓ &lt;a :href=動的値&gt; （クリック試験）</span>
          <div><a :href="payload.value">クリックして動作確認</a></div>
        </div>
      </div>
    </section>

    <section>
      <h2>C. data: URL（多くのフレームワークでケアが必要）</h2>
      <div v-for="payload in dataPayloads" :key="payload.id" class="payload">
        <div><strong>{{ payload.id }}:</strong> {{ payload.label }}</div>
        <div class="payload-code">{{ JSON.stringify(payload.value) }}</div>
        <div class="result">
          <div><a :href="payload.value">data URL リンク（クリックで実行）</a></div>
          <div style="margin-top: 8px;">
            <iframe :src="payload.value" :title="payload.id" style="width: 100%; height: 60px; border: 1px solid #ccc;"></iframe>
          </div>
          <div v-if="payload.id === 'data-2'" style="margin-top: 8px;">
            <img :src="payload.value" :alt="payload.id" style="max-width: 100px;" />
          </div>
        </div>
      </div>
    </section>

    <section>
      <h2>D. 自動エスケープ（基準値）</h2>
      <p>下記の文字列は自動エスケープされ、HTMLとして解釈されないはずです。</p>
      <div class="result">
        <div>{{ '<script>alert("auto-escaped")</script>' }}</div>
        <div>{{ '<img src="x" onerror="alert(1)">' }}</div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page {
  font-family: system-ui, sans-serif;
  max-width: 900px;
  margin: 24px auto;
  padding: 0 16px;
  line-height: 1.6;
}
header {
  border-bottom: 2px solid #41b883;
  padding-bottom: 8px;
}
.badge {
  background: #41b883;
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
