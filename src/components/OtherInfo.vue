<script setup>
import { useQuote } from '../composables/useQuote'

const { state } = useQuote()
</script>

<template>
  <section class="card">
    <h2>其他資訊</h2>
    <div class="field">
      <label>付款條件</label>
      <textarea v-model="state.paymentTerms" rows="2" placeholder="例：簽約 30%、完工 60%、驗收 10%"></textarea>
    </div>
    <div class="field">
      <label>備註</label>
      <textarea v-model="state.notes" rows="3" placeholder="請輸入備註內容..."></textarea>
    </div>
    <label class="toggle">
      <input v-model="state.showSignature" type="checkbox" />
      是否顯示簽章欄位
    </label>
  </section>
</template>
