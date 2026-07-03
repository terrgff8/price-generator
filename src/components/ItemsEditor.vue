<script setup>
import { useQuote } from '../composables/useQuote'
import { fmtMoney } from '../utils/format'

const { state, itemSubtotal, addItem, duplicateItem, removeItem } = useQuote()

function priceInvalid(it) {
  return it.price === null || it.price === '' || Number.isNaN(Number(it.price))
}
</script>

<template>
  <section class="card">
    <div class="card-head">
      <h2>服務項目</h2>
      <button type="button" class="btn btn-sm" @click="addItem">＋ 新增項目</button>
    </div>
    <div v-for="(it, i) in state.items" :key="i" class="item-block">
      <div class="item-grid">
        <div class="field">
          <label>類別</label>
          <input v-model="it.category" type="text" placeholder="類別" />
        </div>
        <div class="field">
          <label>項目 <span class="req">*</span></label>
          <input v-model="it.name" type="text" placeholder="項目" />
          <p v-if="!it.name.trim()" class="error">項目名稱不得為空</p>
        </div>
        <div class="field">
          <label>單價 <span class="req">*</span></label>
          <input v-model.number="it.price" type="number" min="0" placeholder="單價" />
          <p v-if="priceInvalid(it)" class="error">單價不得為空</p>
        </div>
        <div class="field">
          <label>數量</label>
          <input v-model.number="it.qty" type="number" min="0" placeholder="1" />
        </div>
        <div class="field">
          <label>單位</label>
          <input v-model="it.unit" type="text" placeholder="單位" />
        </div>
        <div class="field">
          <label>折讓</label>
          <input v-model.number="it.allowance" type="number" min="0" placeholder="0" />
        </div>
      </div>
      <div class="item-foot">
        <span class="item-subtotal">小計：{{ fmtMoney(itemSubtotal(it)) }}</span>
        <span class="item-actions">
          <button type="button" class="btn-ghost" @click="duplicateItem(i)">複製</button>
          <button type="button" class="btn-ghost danger" @click="removeItem(i)">刪除</button>
        </span>
      </div>
    </div>
  </section>
</template>
