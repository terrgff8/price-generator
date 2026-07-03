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
    <div class="ls-grid">
      <!-- 左窄欄：票據側欄 -->
      <aside class="ls-side">
        <div class="ls-masthead">
          <p class="ls-eyebrow">Quotation</p>
          <h2 class="ls-title">報價單</h2>
        </div>

        <section class="ls-block">
          <h3 class="ls-label">Client ／ 客戶</h3>
          <img v-if="state.customer.logo" :src="state.customer.logo" class="ls-logo" alt="客戶 LOGO" />
          <p class="ls-name">{{ state.customer.name || '[客戶名稱]' }}</p>
          <p v-if="state.customer.taxId"><span>統編</span>{{ state.customer.taxId }}</p>
          <p v-if="state.customer.contact"><span>聯絡人</span>{{ state.customer.contact }}</p>
          <p v-if="state.customer.phone"><span>電話</span>{{ state.customer.phone }}<template v-if="state.customer.ext"> #{{ state.customer.ext }}</template></p>
          <p v-if="state.customer.email"><span>E-mail</span>{{ state.customer.email }}</p>
          <p v-if="state.customer.address"><span>地址</span>{{ state.customer.address }}</p>
        </section>

        <section class="ls-block">
          <h3 class="ls-label">From ／ 報價方</h3>
          <img v-if="state.vendor.logo" :src="state.vendor.logo" class="ls-logo" alt="公司 LOGO" />
          <p class="ls-name">{{ state.vendor.name }}</p>
          <p v-if="state.vendor.taxId"><span>統編</span>{{ state.vendor.taxId }}</p>
          <p v-if="state.vendor.phone"><span>電話</span>{{ state.vendor.phone }}<template v-if="state.vendor.ext"> #{{ state.vendor.ext }}</template></p>
          <p v-if="state.vendor.email"><span>E-mail</span>{{ state.vendor.email }}</p>
          <p v-if="state.vendor.address"><span>地址</span>{{ state.vendor.address }}</p>
        </section>

        <section class="ls-block">
          <h3 class="ls-label">Date ／ 日期</h3>
          <p><span>報價日期</span>{{ state.quoteDate }}</p>
          <p v-if="state.validUntil"><span>有效日期</span>{{ state.validUntil }}</p>
        </section>

        <div class="ls-totals">
          <p class="ls-totals-eyebrow">Total ／ 總計</p>
          <div class="ls-trow"><span>合計</span><span>{{ fmtMoney(itemsTotal) }}</span></div>
          <div v-if="discountAmount > 0" class="ls-trow"><span>折扣</span><span>-{{ fmtMoney(discountAmount) }}</span></div>
          <div class="ls-trow"><span>未稅</span><span>{{ fmtMoney(preTaxTotal) }}</span></div>
          <div class="ls-trow"><span>稅額{{ taxLabel ? `（${taxLabel}）` : '' }}</span><span>{{ fmtMoney(taxAmount) }}</span></div>
          <div class="ls-trow ls-grand"><span>總計</span><span>{{ fmtMoney(grandTotal) }}</span></div>
        </div>
      </aside>

      <!-- 右寬欄：項目與條件 -->
      <main class="ls-main">
        <h3 class="ls-label ls-main-label">Items ／ 報價項目</h3>
        <table class="ls-table">
          <thead>
            <tr>
              <th class="ls-idx">#</th>
              <th>類別</th>
              <th>項目</th>
              <th class="ls-num">單價</th>
              <th class="ls-num">數量</th>
              <th>單位</th>
              <th class="ls-num">折讓</th>
              <th class="ls-num">小計</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(it, i) in state.items" :key="i">
              <td class="ls-idx">{{ i + 1 }}</td>
              <td>{{ it.category }}</td>
              <td>{{ it.name }}</td>
              <td class="ls-num">{{ fmtNumber(it.price) }}</td>
              <td class="ls-num">{{ fmtNumber(it.qty) }}</td>
              <td>{{ it.unit }}</td>
              <td class="ls-num">{{ fmtNumber(it.allowance) }}</td>
              <td class="ls-num">{{ fmtNumber(itemSubtotal(it)) }}</td>
            </tr>
          </tbody>
        </table>

        <div v-if="state.paymentTerms" class="ls-section">
          <h3 class="ls-label ls-main-label">Payment ／ 付款條件</h3>
          <p class="ls-pre">{{ state.paymentTerms }}</p>
        </div>
        <div v-if="state.notes" class="ls-section">
          <h3 class="ls-label ls-main-label">Notes ／ 備註</h3>
          <p class="ls-pre">{{ state.notes }}</p>
        </div>
      </main>
    </div>

    <!-- 簽章：橫跨整寬 -->
    <div v-if="state.showSignature" class="ls-sig-row">
      <div class="ls-sig-box">
        <div class="ls-sig-space"></div>
        <p>客戶簽章</p>
      </div>
      <div class="ls-sig-box">
        <div class="ls-sig-space">
          <img v-if="state.vendor.stamp" :src="state.vendor.stamp" class="ls-stamp" alt="發票章" />
        </div>
        <p>報價人員簽章</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ls-grid {
  display: grid;
  grid-template-columns: 30% 1fr;
  align-items: stretch;
}

/* ---- 左窄欄 ---- */
.ls-side {
  background: #f2f2f2;
  border-right: 1px solid #1a1a1b;
  padding: 18px 16px 16px;
  display: flex;
  flex-direction: column;
}

.ls-masthead {
  border-bottom: 2px solid #1a1a1b;
  padding-bottom: 12px;
  margin-bottom: 14px;
}

.ls-eyebrow {
  margin: 0 0 4px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 6px;
  text-transform: uppercase;
  color: #c5a059;
}

.ls-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 8px;
  color: #1a1a1b;
}

.ls-block {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(26, 26, 27, 0.25);
}

.ls-label {
  margin: 0 0 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #c5a059;
}

.ls-logo {
  display: block;
  max-height: 44px;
  max-width: 130px;
  object-fit: contain;
  margin-bottom: 6px;
}

.ls-name {
  margin: 0 0 4px;
  font-weight: 700;
  font-size: 14px;
  color: #1a1a1b;
}

.ls-block p {
  margin: 2px 0;
  font-size: 12px;
  word-break: break-all;
}

.ls-block p span {
  display: inline-block;
  min-width: 3.5em;
  color: #4a4a4a;
  letter-spacing: 1px;
  margin-right: 4px;
}

/* 總計強調框：黑底白字，推到左欄最底 */
.ls-totals {
  margin-top: auto;
  background: #1a1a1b;
  color: #f2f2f2;
  padding: 12px 14px 14px;
}

.ls-totals-eyebrow {
  margin: 0 0 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #c5a059;
}

.ls-trow {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 3px 0;
  font-size: 12px;
}

.ls-trow span:last-child {
  text-align: right;
}

.ls-grand {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 1px solid rgba(242, 242, 242, 0.45);
  font-size: 15px;
  font-weight: 800;
}

/* 全頁唯一氧氣藍錨點 */
.ls-grand span:last-child::before {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  background: #00e5ff;
  margin-right: 7px;
}

/* ---- 右寬欄 ---- */
.ls-main {
  background: #ffffff;
  padding: 18px 0 16px 18px;
  min-width: 0;
}

.ls-main-label {
  border-bottom: 2px solid #1a1a1b;
  padding-bottom: 5px;
  margin-bottom: 8px;
  color: #1a1a1b;
}

.ls-main-label::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  background: #c5a059;
  border: 1px solid #1a1a1b;
  margin-right: 8px;
}

.ls-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 18px;
  font-size: 12px;
}

.ls-table th {
  padding: 6px 6px;
  text-align: left;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #4a4a4a;
  border-bottom: 1px solid #1a1a1b;
  white-space: nowrap;
}

.ls-table td {
  padding: 7px 6px;
  border-bottom: 1px solid rgba(26, 26, 27, 0.25);
  vertical-align: top;
}

.ls-table tbody tr:last-child td {
  border-bottom: 1px solid #1a1a1b;
}

.ls-table .ls-num {
  text-align: right;
  white-space: nowrap;
}

.ls-table .ls-idx {
  width: 26px;
  text-align: center;
  color: #4a4a4a;
}

.ls-section {
  margin-top: 14px;
}

.ls-pre {
  margin: 0;
  white-space: pre-wrap;
  font-size: 12px;
  color: #1a1a1b;
}

/* ---- 簽章（兩欄 grid 之外，橫跨整寬） ---- */
.ls-sig-row {
  display: flex;
  gap: 40px;
  margin-top: 40px;
  padding-top: 4px;
}

.ls-sig-box {
  flex: 1;
  text-align: center;
}

.ls-sig-space {
  height: 84px;
  border-bottom: 1px solid #1a1a1b;
  position: relative;
}

.ls-sig-box p {
  margin: 6px 0 0;
  color: #4a4a4a;
  font-size: 12px;
  letter-spacing: 4px;
}

.ls-stamp {
  position: absolute;
  left: 50%;
  bottom: 4px;
  transform: translateX(-50%);
  max-height: 78px;
  max-width: 160px;
}
</style>
