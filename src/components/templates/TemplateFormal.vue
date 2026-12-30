<script setup>
import { computed } from 'vue'
import { useQuote } from '../../composables/useQuote'
import { buildFormal, fmtPlain } from '../../utils/formal'

const { state, totals, itemSubtotal } = useQuote()
const doc = computed(() => buildFormal(state, totals.value, itemSubtotal))
</script>

<template>
  <div class="tf">
    <p class="tf-title">報價單</p>

    <table class="tf-table">
      <colgroup>
        <col class="tf-w-label" />
        <col />
        <col class="tf-w-label" />
        <col />
      </colgroup>
      <tbody>
        <tr v-for="(row, i) in doc.info" :key="i">
          <template v-for="([label, value], j) in row" :key="j">
            <th>{{ label }}</th>
            <td :colspan="row.length === 1 ? 3 : 1">{{ value }}</td>
          </template>
        </tr>
      </tbody>
    </table>

    <p class="tf-currency">單位：新臺幣元</p>
    <table class="tf-table">
      <colgroup>
        <col v-for="(c, i) in doc.columns" :key="i" :style="{ width: c.width }" />
      </colgroup>
      <thead>
        <tr>
          <th v-for="c in doc.columns" :key="c.label">{{ c.label }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in doc.rows" :key="i">
          <td v-for="(value, j) in row" :key="j" :class="`tf-${doc.columns[j].kind}`">
            {{ doc.columns[j].kind === 'num' ? fmtPlain(value) : value }}
          </td>
        </tr>
        <tr v-for="[label, value] in doc.sums" :key="label">
          <td :colspan="doc.columns.length - 1" class="tf-num">{{ label }}</td>
          <td class="tf-num">{{ fmtPlain(value) }}</td>
        </tr>
        <tr>
          <td :colspan="doc.columns.length">總價（大寫）：{{ doc.grandText }}</td>
        </tr>
      </tbody>
    </table>

    <table v-if="doc.remarks.length" class="tf-table">
      <colgroup>
        <col class="tf-w-label" />
        <col />
      </colgroup>
      <tbody>
        <tr v-for="[label, text] in doc.remarks" :key="label">
          <th>{{ label }}</th>
          <td class="tf-pre">{{ text }}</td>
        </tr>
      </tbody>
    </table>

    <table v-if="state.showSignature" class="tf-table">
      <tbody>
        <tr>
          <td class="tf-seal">
            廠商印章：
            <img v-if="state.vendor.stamp" :src="state.vendor.stamp" class="tf-stamp" alt="發票章" />
          </td>
          <td class="tf-seal">負責人印章：</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.tf {
  color: #000000;
  font-family: 'DFKai-SB', '標楷體', 'BiauKai', 'BiauKaiTC', '標楷體-繁', serif;
  font-size: 16px;
  line-height: 1.5;
}

.tf-title {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 400;
  text-align: center;
}

.tf-table {
  width: 100%;
  margin: 0 0 16px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  border-top: 1px solid #000000;
  border-left: 1px solid #000000;
}

.tf-table th,
.tf-table td {
  border-right: 1px solid #000000;
  border-bottom: 1px solid #000000;
  padding: 5px 8px;
  font-weight: 400;
  text-align: left;
  vertical-align: middle;
  overflow-wrap: anywhere;
}

.tf-table th {
  text-align: center;
}

.tf-table .tf-num {
  text-align: right;
}

.tf-table .tf-index,
.tf-table .tf-unit {
  text-align: center;
}

.tf-w-label {
  width: 92px;
}

.tf-currency {
  margin: 0 0 4px;
  text-align: right;
}

.tf-pre {
  white-space: pre-wrap;
}

.tf-table .tf-seal {
  position: relative;
  height: 130px;
  vertical-align: top;
}

.tf-stamp {
  position: absolute;
  left: 50%;
  bottom: 8px;
  transform: translateX(-50%);
  max-height: 90px;
  max-width: 200px;
}
</style>
