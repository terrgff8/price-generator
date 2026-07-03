<script setup>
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
</script>

<template>
  <div class="tpl">
    <!-- 商務信函式 Header：左標題 / 右報價方資訊 -->
    <header class="lc-header">
      <div class="lc-header-left">
        <p class="lc-eyebrow">QUOTATION</p>
        <h2 class="lc-title">報價單</h2>
      </div>
      <div class="lc-header-right">
        <img v-if="state.vendor.logo" :src="state.vendor.logo" class="lc-logo" alt="公司 LOGO" />
        <p class="lc-vendor-name">{{ state.vendor.name }}</p>
        <p v-if="state.vendor.taxId"><span>統一編號</span>{{ state.vendor.taxId }}</p>
        <p v-if="state.vendor.phone"><span>電話</span>{{ state.vendor.phone }}<template v-if="state.vendor.ext"> #{{ state.vendor.ext }}</template></p>
        <p v-if="state.vendor.email"><span>E-mail</span>{{ state.vendor.email }}</p>
        <p v-if="state.vendor.address"><span>地址</span>{{ state.vendor.address }}</p>
      </div>
    </header>

    <!-- 致：客戶抬頭 -->
    <section class="lc-to">
      <div class="lc-to-main">
        <p class="lc-to-label">TO</p>
        <p class="lc-to-name">致：{{ state.customer.name || '[客戶名稱]' }}</p>
        <div class="lc-to-detail">
          <p v-if="state.customer.taxId"><span>統一編號</span>{{ state.customer.taxId }}</p>
          <p v-if="state.customer.contact"><span>聯絡人</span>{{ state.customer.contact }}</p>
          <p v-if="state.customer.phone"><span>電話</span>{{ state.customer.phone }}<template v-if="state.customer.ext"> #{{ state.customer.ext }}</template></p>
          <p v-if="state.customer.email"><span>E-mail</span>{{ state.customer.email }}</p>
          <p v-if="state.customer.address"><span>地址</span>{{ state.customer.address }}</p>
        </div>
      </div>
      <img v-if="state.customer.logo" :src="state.customer.logo" class="lc-logo lc-logo-cust" alt="客戶 LOGO" />
    </section>

    <!-- 日期列 -->
    <section class="lc-dates">
      <div class="lc-date-cell">
        <span class="lc-date-label">DATE ／ 報價日期</span>
        <span class="lc-date-value">{{ state.quoteDate }}</span>
      </div>
      <div v-if="state.validUntil" class="lc-date-cell">
        <span class="lc-date-label">VALID UNTIL ／ 有效日期</span>
        <span class="lc-date-value">{{ state.validUntil }}</span>
      </div>
    </section>

    <!-- 明細表：# / 項目 / 數量 / 單位 / 單價 / 小計 -->
    <table class="lc-table">
      <thead>
        <tr>
          <th class="lc-idx">#</th>
          <th>項目</th>
          <th class="lc-num lc-qty">數量</th>
          <th class="lc-unit">單位</th>
          <th class="lc-num lc-price">單價</th>
          <th class="lc-num lc-allow">折讓</th>
          <th class="lc-num lc-sub">小計</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(it, i) in state.items" :key="i">
          <td class="lc-idx">{{ i + 1 }}</td>
          <td>
            <small v-if="it.category" class="lc-cat">{{ it.category }}</small>
            {{ it.name }}
          </td>
          <td class="lc-num">{{ fmtNumber(it.qty) }}</td>
          <td class="lc-unit">{{ it.unit }}</td>
          <td class="lc-num">{{ fmtNumber(it.price) }}</td>
          <td class="lc-num">{{ fmtNumber(it.allowance) }}</td>
          <td class="lc-num">{{ fmtNumber(itemSubtotal(it)) }}</td>
        </tr>
      </tbody>
    </table>

    <!-- 底部：左付款條件/備註，右總計 -->
    <section class="lc-bottom">
      <div class="lc-bottom-left">
        <div v-if="state.paymentTerms" class="lc-section">
          <h3><span class="lc-sec-en">PAYMENT TERMS</span>付款條件</h3>
          <p class="lc-pre">{{ state.paymentTerms }}</p>
        </div>
        <div v-if="state.notes" class="lc-section">
          <h3><span class="lc-sec-en">NOTES</span>備註</h3>
          <p class="lc-pre">{{ state.notes }}</p>
        </div>
      </div>
      <div class="lc-totals">
        <div class="lc-trow"><span>合計</span><span>{{ fmtMoney(itemsTotal) }}</span></div>
        <div v-if="discountAmount > 0" class="lc-trow"><span>折扣</span><span>-{{ fmtMoney(discountAmount) }}</span></div>
        <div class="lc-trow"><span>未稅</span><span>{{ fmtMoney(preTaxTotal) }}</span></div>
        <div class="lc-trow"><span>稅額{{ taxLabel ? `（${taxLabel}）` : '' }}</span><span>{{ fmtMoney(taxAmount) }}</span></div>
        <div class="lc-trow lc-grand"><span>總計</span><span>{{ fmtMoney(grandTotal) }}</span></div>
      </div>
    </section>

    <!-- 簽章雙欄 -->
    <section v-if="state.showSignature" class="lc-sig-row">
      <div class="lc-sig-box">
        <div class="lc-sig-space"></div>
        <p>客戶簽章</p>
      </div>
      <div class="lc-sig-box">
        <div class="lc-sig-space">
          <img v-if="state.vendor.stamp" :src="state.vendor.stamp" class="lc-stamp" alt="發票章" />
        </div>
        <p>報價人員簽章</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ===== 商務信函式（Ludens 白色藍圖風） ===== */

/* Header */
.lc-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  border-bottom: 2px solid #1a1a1b;
  padding-bottom: 16px;
  margin-bottom: 14px;
}

.lc-eyebrow {
  margin: 0 0 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 8px;
  text-transform: uppercase;
  color: #c5a059;
}

.lc-title {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 12px;
  line-height: 1.2;
  color: #1a1a1b;
}

.lc-header-right {
  text-align: right;
  font-size: 11px;
  line-height: 1.7;
  color: #1a1a1b;
  max-width: 320px;
}

.lc-header-right p {
  margin: 0;
}

.lc-header-right p span,
.lc-to-detail p span {
  color: #4a4a4a;
  margin-right: 6px;
}

.lc-vendor-name {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
}

.lc-logo {
  max-height: 44px;
  max-width: 140px;
  object-fit: contain;
  margin-bottom: 6px;
}

/* 致：客戶抬頭 */
.lc-to {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  border-bottom: 1px solid #1a1a1b;
  padding-bottom: 14px;
  margin-bottom: 14px;
}

.lc-to-label {
  margin: 0 0 2px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 6px;
  text-transform: uppercase;
  color: #4a4a4a;
}

.lc-to-name {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #1a1a1b;
}

.lc-to-detail {
  font-size: 11px;
  line-height: 1.7;
}

.lc-to-detail p {
  margin: 0;
}

.lc-logo-cust {
  margin-top: 4px;
  margin-bottom: 0;
}

/* 日期列 */
.lc-dates {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.lc-date-cell {
  border: 1px solid #1a1a1b;
  border-left: 3px solid #c5a059;
  padding: 6px 14px;
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.lc-date-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #4a4a4a;
}

.lc-date-value {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #1a1a1b;
}

/* 明細表 */
.lc-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
}

.lc-table th {
  border-top: 2px solid #1a1a1b;
  border-bottom: 1px solid #1a1a1b;
  padding: 8px 10px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #1a1a1b;
  background: #ffffff;
}

.lc-table td {
  border-bottom: 1px solid rgba(26, 26, 27, 0.25);
  padding: 8px 10px;
  text-align: left;
  background: #ffffff;
  vertical-align: top;
}

.lc-table tbody tr:last-child td {
  border-bottom: 2px solid #1a1a1b;
}

.lc-table .lc-num {
  text-align: right;
}

.lc-table .lc-idx {
  width: 36px;
  text-align: center;
  color: #4a4a4a;
}

.lc-table .lc-qty {
  width: 64px;
}

.lc-table .lc-unit {
  width: 60px;
}

.lc-table .lc-price {
  width: 96px;
}

.lc-table .lc-sub {
  width: 104px;
}

.lc-cat {
  display: block;
  color: #4a4a4a;
  font-size: 10px;
  letter-spacing: 2px;
}

/* 底部：左條件/備註 + 右總計 */
.lc-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 32px;
  margin-bottom: 8px;
}

.lc-bottom-left {
  flex: 1;
  min-width: 0;
}

.lc-section {
  margin-bottom: 14px;
}

.lc-section h3 {
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #1a1a1b;
  border-left: 3px solid #c5a059;
  padding-left: 8px;
}

.lc-sec-en {
  display: block;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #c5a059;
}

.lc-pre {
  margin: 0;
  white-space: pre-wrap;
  font-size: 12px;
  color: #1a1a1b;
}

.lc-totals {
  width: 280px;
  flex-shrink: 0;
}

.lc-trow {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  border-bottom: 1px solid rgba(26, 26, 27, 0.2);
}

.lc-trow span:first-child {
  color: #4a4a4a;
  letter-spacing: 1px;
}

.lc-trow.lc-grand {
  border-top: 2px solid #1a1a1b;
  border-bottom: 3px double #1a1a1b;
  margin-top: 6px;
  padding-top: 8px;
  padding-bottom: 6px;
  font-size: 16px;
  font-weight: 800;
}

.lc-trow.lc-grand span:first-child {
  color: #1a1a1b;
  letter-spacing: 3px;
}

/* 氧氣藍全頁唯一錨點：總計金額前的小方塊 */
.lc-trow.lc-grand span:last-child::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  background: #00e5ff;
  margin-right: 8px;
}

/* 簽章雙欄 */
.lc-sig-row {
  display: flex;
  gap: 32px;
  margin-top: 44px;
}

.lc-sig-box {
  flex: 1;
  text-align: center;
}

.lc-sig-space {
  height: 84px;
  border-bottom: 1px solid #1a1a1b;
  position: relative;
}

.lc-sig-box p {
  margin: 6px 0 0;
  color: #4a4a4a;
  font-size: 12px;
  letter-spacing: 3px;
}

.lc-stamp {
  position: absolute;
  left: 50%;
  bottom: 4px;
  transform: translateX(-50%);
  max-height: 78px;
  max-width: 160px;
}
</style>
