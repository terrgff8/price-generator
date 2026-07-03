<script setup>
import { computed } from 'vue'
import { useQuote } from '../../composables/useQuote'
import { fmtMoney, fmtNumber } from '../../utils/format'

const {
  state,
  itemSubtotal,
  itemsTotal,
  discountAmount,
  preTaxTotal,
  taxAmount,
  grandTotal,
  taxLabel,
} = useQuote()

const groups = computed(() => {
  const m = new Map()
  state.items.forEach((it) => {
    const key = it.category.trim() || '未分類'
    if (!m.has(key)) m.set(key, [])
    m.get(key).push(it)
  })
  return [...m.entries()].map(([name, items], i) => ({
    no: String(i + 1).padStart(2, '0'),
    name,
    items,
    total: items.reduce((s, it) => s + itemSubtotal(it), 0),
  }))
})
</script>

<template>
  <div class="tpl ld-tpl">
    <!-- 眉標＋大標＋LOGO -->
    <header class="ld-head">
      <div class="ld-head-text">
        <p class="ld-eyebrow">QUOTATION — SPECIFICATION SHEET</p>
        <h2 class="ld-title">報價單</h2>
      </div>
      <div class="ld-head-logos">
        <img v-if="state.vendor.logo" :src="state.vendor.logo" class="ld-logo" alt="公司 LOGO" />
        <img v-if="state.customer.logo" :src="state.customer.logo" class="ld-logo" alt="客戶 LOGO" />
      </div>
    </header>

    <!-- 工程圖 Title Block -->
    <div class="ld-block">
      <div class="ld-band">
        <div class="ld-stub">
          <span class="ld-stub-zh">客戶</span>
          <span class="ld-stub-en">CLIENT</span>
        </div>
        <div class="ld-cells">
          <div class="ld-row">
            <div class="ld-cell ld-cell-wide">
              <span class="ld-label">客戶名稱</span>
              <span class="ld-value">{{ state.customer.name || '—' }}</span>
            </div>
            <div v-if="state.customer.taxId" class="ld-cell">
              <span class="ld-label">統一編號</span>
              <span class="ld-value">{{ state.customer.taxId }}</span>
            </div>
            <div v-if="state.customer.contact" class="ld-cell">
              <span class="ld-label">聯絡人</span>
              <span class="ld-value">{{ state.customer.contact }}</span>
            </div>
            <div v-if="state.customer.phone" class="ld-cell">
              <span class="ld-label">電話</span>
              <span class="ld-value">{{ state.customer.phone }}<template v-if="state.customer.ext"> #{{ state.customer.ext }}</template></span>
            </div>
          </div>
          <div v-if="state.customer.email || state.customer.address" class="ld-row">
            <div v-if="state.customer.email" class="ld-cell">
              <span class="ld-label">E-MAIL</span>
              <span class="ld-value">{{ state.customer.email }}</span>
            </div>
            <div v-if="state.customer.address" class="ld-cell ld-cell-grow">
              <span class="ld-label">地址</span>
              <span class="ld-value">{{ state.customer.address }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="ld-band">
        <div class="ld-stub">
          <span class="ld-stub-zh">報價方</span>
          <span class="ld-stub-en">VENDOR</span>
        </div>
        <div class="ld-cells">
          <div class="ld-row">
            <div class="ld-cell ld-cell-wide">
              <span class="ld-label">報價方名稱</span>
              <span class="ld-value">{{ state.vendor.name }}</span>
            </div>
            <div v-if="state.vendor.taxId" class="ld-cell">
              <span class="ld-label">統一編號</span>
              <span class="ld-value">{{ state.vendor.taxId }}</span>
            </div>
            <div v-if="state.vendor.phone" class="ld-cell">
              <span class="ld-label">電話</span>
              <span class="ld-value">{{ state.vendor.phone }}<template v-if="state.vendor.ext"> #{{ state.vendor.ext }}</template></span>
            </div>
          </div>
          <div v-if="state.vendor.email || state.vendor.address" class="ld-row">
            <div v-if="state.vendor.email" class="ld-cell">
              <span class="ld-label">E-MAIL</span>
              <span class="ld-value">{{ state.vendor.email }}</span>
            </div>
            <div v-if="state.vendor.address" class="ld-cell ld-cell-grow">
              <span class="ld-label">地址</span>
              <span class="ld-value">{{ state.vendor.address }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="ld-band">
        <div class="ld-stub">
          <span class="ld-stub-zh">日期</span>
          <span class="ld-stub-en">DATES</span>
        </div>
        <div class="ld-cells">
          <div class="ld-row">
            <div class="ld-cell">
              <span class="ld-label">報價日期</span>
              <span class="ld-value">{{ state.quoteDate }}</span>
            </div>
            <div v-if="state.validUntil" class="ld-cell">
              <span class="ld-label">有效日期</span>
              <span class="ld-value">{{ state.validUntil }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 類別小節 -->
    <section v-for="g in groups" :key="g.name" class="ld-section">
      <div class="ld-secbar">
        <span class="ld-secno">{{ g.no }}</span>
        <span class="ld-secname">{{ g.name }}</span>
        <span class="ld-sectag">SECTION</span>
      </div>
      <table class="ld-table">
        <thead>
          <tr>
            <th>項目</th>
            <th class="ld-num ld-w-price">單價</th>
            <th class="ld-num ld-w-qty">數量</th>
            <th class="ld-w-unit">單位</th>
            <th class="ld-num ld-w-allow">折讓</th>
            <th class="ld-num ld-w-sub">小計</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, i) in g.items" :key="i">
            <td>{{ it.name }}</td>
            <td class="ld-num">{{ fmtNumber(it.price) }}</td>
            <td class="ld-num">{{ fmtNumber(it.qty) }}</td>
            <td>{{ it.unit }}</td>
            <td class="ld-num">{{ fmtNumber(it.allowance) }}</td>
            <td class="ld-num">{{ fmtNumber(itemSubtotal(it)) }}</td>
          </tr>
          <tr class="ld-subrow">
            <td colspan="5"><span class="ld-sub-en">SUBTOTAL</span>{{ g.name }} 小計</td>
            <td class="ld-num">{{ fmtNumber(g.total) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- 彙總 -->
    <div class="ld-summary">
      <div class="ld-summary-head">彙總 <span>SUMMARY</span></div>
      <div class="ld-srow"><span>合計</span><span>{{ fmtMoney(itemsTotal) }}</span></div>
      <div v-if="discountAmount > 0" class="ld-srow"><span>折扣</span><span>-{{ fmtMoney(discountAmount) }}</span></div>
      <div class="ld-srow"><span>未稅</span><span>{{ fmtMoney(preTaxTotal) }}</span></div>
      <div class="ld-srow"><span>稅額{{ taxLabel ? `（${taxLabel}）` : '' }}</span><span>{{ fmtMoney(taxAmount) }}</span></div>
      <div class="ld-srow ld-grand"><span>總計</span><span><i class="ld-anchor"></i>{{ fmtMoney(grandTotal) }}</span></div>
    </div>

    <!-- 條款 -->
    <div v-if="state.paymentTerms" class="ld-note">
      <div class="ld-note-head">付款條件 <span>PAYMENT TERMS</span></div>
      <p class="ld-note-body">{{ state.paymentTerms }}</p>
    </div>
    <div v-if="state.notes" class="ld-note">
      <div class="ld-note-head">備註 <span>REMARKS</span></div>
      <p class="ld-note-body">{{ state.notes }}</p>
    </div>

    <!-- 簽章 -->
    <div v-if="state.showSignature" class="ld-sig-row">
      <div class="ld-sig-box">
        <div class="ld-sig-head">客戶簽章 <span>CLIENT SIGNATURE</span></div>
        <div class="ld-sig-space"></div>
      </div>
      <div class="ld-sig-box">
        <div class="ld-sig-head">報價人員簽章 <span>VENDOR SIGNATURE</span></div>
        <div class="ld-sig-space">
          <img v-if="state.vendor.stamp" :src="state.vendor.stamp" class="ld-stamp" alt="發票章" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ===== 眉標＋大標 ===== */
.ld-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 14px;
}

.ld-eyebrow {
  margin: 0 0 4px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 7px;
  color: #c5a059;
  text-transform: uppercase;
}

.ld-title {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 12px;
  line-height: 1.2;
  color: #1a1a1b;
}

.ld-head-logos {
  display: flex;
  align-items: flex-end;
  gap: 14px;
}

.ld-logo {
  max-height: 46px;
  max-width: 130px;
  object-fit: contain;
}

/* ===== 工程圖 Title Block ===== */
.ld-block {
  border: 2px solid #1a1a1b;
}

.ld-band {
  display: flex;
}

.ld-band + .ld-band {
  border-top: 1px solid #1a1a1b;
}

.ld-stub {
  flex: none;
  width: 78px;
  border-right: 1px solid #1a1a1b;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px 4px;
  background: #f2f2f2;
}

.ld-stub-zh {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 3px;
  color: #1a1a1b;
}

.ld-stub-en {
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #c5a059;
  margin-top: 2px;
}

.ld-cells {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ld-row {
  display: flex;
  flex: 1;
}

.ld-row + .ld-row {
  border-top: 1px solid #1a1a1b;
}

.ld-cell {
  flex: 1 1 0;
  min-width: 0;
  padding: 5px 10px 6px;
}

.ld-cell + .ld-cell {
  border-left: 1px solid #1a1a1b;
}

.ld-cell-wide {
  flex: 1.4 1 0;
}

.ld-cell-grow {
  flex: 2.2 1 0;
}

.ld-label {
  display: block;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #4a4a4a;
  text-transform: uppercase;
}

.ld-value {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1b;
  word-break: break-all;
}

/* ===== 類別小節 ===== */
.ld-section {
  margin-top: 18px;
}

.ld-secbar {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #c5a059;
  border: 1px solid #1a1a1b;
  border-bottom: none;
  padding: 5px 12px;
}

.ld-secno {
  background: #1a1a1b;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  padding: 1px 8px;
}

.ld-secname {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #1a1a1b;
}

.ld-sectag {
  margin-left: auto;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 3px;
  color: rgba(26, 26, 27, 0.55);
}

.ld-table {
  width: 100%;
  border-collapse: collapse;
}

.ld-table th,
.ld-table td {
  border: 1px solid #1a1a1b;
  padding: 6px 10px;
  text-align: left;
  background: #ffffff;
  font-size: 12.5px;
}

.ld-table th {
  background: #f2f2f2;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  border-bottom: 2px solid #1a1a1b;
}

.ld-num {
  text-align: right;
}

.ld-w-price { width: 92px; }
.ld-w-qty { width: 62px; }
.ld-w-unit { width: 58px; }
.ld-w-allow { width: 80px; }
.ld-w-sub { width: 104px; }

.ld-subrow td {
  border-top: 2px solid #1a1a1b;
  font-weight: 700;
  color: #1a1a1b;
  background: #ffffff;
}

.ld-sub-en {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #4a4a4a;
  margin-right: 8px;
}

/* ===== 彙總 ===== */
.ld-summary {
  margin-left: auto;
  margin-top: 18px;
  width: 320px;
  border: 2px solid #1a1a1b;
}

.ld-summary-head {
  padding: 5px 12px;
  background: #f2f2f2;
  border-bottom: 1px solid #1a1a1b;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 4px;
  color: #1a1a1b;
}

.ld-summary-head span {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #c5a059;
  margin-left: 6px;
}

.ld-srow {
  display: flex;
  justify-content: space-between;
  padding: 6px 12px;
}

.ld-srow + .ld-srow {
  border-top: 1px solid rgba(26, 26, 27, 0.25);
}

.ld-srow span:first-child {
  color: #4a4a4a;
  letter-spacing: 1px;
}

.ld-srow.ld-grand {
  background: #1a1a1b;
  color: #ffffff;
  font-size: 16px;
  font-weight: 800;
  padding: 9px 12px;
  border-top: 2px solid #1a1a1b;
}

.ld-srow.ld-grand span:first-child {
  color: #ffffff;
  letter-spacing: 4px;
}

.ld-anchor {
  display: inline-block;
  width: 8px;
  height: 8px;
  background: #00e5ff;
  margin-right: 10px;
}

/* ===== 條款 ===== */
.ld-note {
  margin-top: 16px;
  border: 1px solid #1a1a1b;
}

.ld-note-head {
  padding: 4px 10px;
  border-bottom: 1px solid #1a1a1b;
  border-left: 4px solid #c5a059;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #1a1a1b;
}

.ld-note-head span {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #4a4a4a;
  margin-left: 6px;
}

.ld-note-body {
  margin: 0;
  padding: 8px 10px;
  white-space: pre-wrap;
  font-size: 12.5px;
  color: #1a1a1b;
}

/* ===== 簽章 ===== */
.ld-sig-row {
  display: flex;
  gap: 24px;
  margin-top: 28px;
}

.ld-sig-box {
  flex: 1;
  border: 1px solid #1a1a1b;
}

.ld-sig-head {
  padding: 3px 10px;
  border-bottom: 1px solid #1a1a1b;
  background: #f2f2f2;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #4a4a4a;
}

.ld-sig-head span {
  font-size: 8px;
  letter-spacing: 2px;
  color: #c5a059;
  margin-left: 6px;
}

.ld-sig-space {
  height: 92px;
  position: relative;
}

.ld-stamp {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  max-height: 80px;
  max-width: 150px;
}
</style>
