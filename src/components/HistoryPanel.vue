<script setup>
import { useQuote } from '../composables/useQuote'
import { useHistory } from '../composables/useHistory'

const { snapshot, loadSnapshot } = useQuote()
const { records, save, remove, MAX } = useHistory()

function onSave() {
  save(snapshot())
}

function onLoad(rec) {
  loadSnapshot(JSON.parse(JSON.stringify(rec.data)))
}

function onRemove(rec) {
  if (confirm(`確定刪除「${rec.label}」這筆記錄？`)) remove(rec.id)
}
</script>

<template>
  <section class="card">
    <div class="card-head">
      <h2>歷史記錄</h2>
      <button type="button" class="btn btn-sm" @click="onSave">儲存記錄</button>
    </div>
    <p class="hint">最多保留 {{ MAX }} 筆，儲存於本機瀏覽器</p>
    <p v-if="!records.length" class="hint">尚無記錄</p>
    <ul v-else class="history-list">
      <li v-for="rec in records" :key="rec.id">
        <div class="history-info">
          <strong>{{ rec.label }}</strong>
          <small>{{ rec.savedAt }}</small>
        </div>
        <span class="item-actions">
          <button type="button" class="btn-ghost" @click="onLoad(rec)">載入</button>
          <button type="button" class="btn-ghost danger" @click="onRemove(rec)">刪除</button>
        </span>
      </li>
    </ul>
  </section>
</template>
