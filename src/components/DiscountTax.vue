<script setup>
import { useQuote, TAX_OPTIONS } from '../composables/useQuote'

const { state } = useQuote()
</script>

<template>
  <section class="card">
    <h2>折扣與稅別</h2>
    <div class="field">
      <label>折扣設定</label>
      <div class="row">
        <select v-model="state.discountType" class="w-mid">
          <option value="amount">固定金額</option>
          <option value="percent">折數</option>
        </select>
        <input
          v-model.number="state.discountValue"
          type="number"
          min="0"
          :placeholder="state.discountType === 'amount' ? '輸入折扣金額' : '輸入折數（90 = 9 折）'"
        />
      </div>
    </div>
    <div class="field">
      <label>稅別</label>
      <div class="row">
        <select v-model="state.taxType">
          <option v-for="opt in TAX_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
        <input
          v-if="state.taxType === 'custom'"
          v-model.number="state.customTaxRate"
          type="number"
          min="0"
          class="w-mid"
          placeholder="稅率 %"
        />
      </div>
    </div>
  </section>
</template>
