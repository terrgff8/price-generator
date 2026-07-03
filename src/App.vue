<script setup>
import CustomerForm from './components/CustomerForm.vue'
import VendorForm from './components/VendorForm.vue'
import ItemsEditor from './components/ItemsEditor.vue'
import DiscountTax from './components/DiscountTax.vue'
import OtherInfo from './components/OtherInfo.vue'
import HistoryPanel from './components/HistoryPanel.vue'
import PreviewPane from './components/PreviewPane.vue'
</script>

<template>
  <header class="app-header">
    <h1>報價單產生器</h1>
    <p>免費線上報價單工具｜支援 PDF、圖片、Excel 匯出</p>
  </header>
  <main class="layout">
    <div class="form-col">
      <CustomerForm />
      <VendorForm />
      <ItemsEditor />
      <DiscountTax />
      <OtherInfo />
      <HistoryPanel />
    </div>
    <div class="preview-col">
      <PreviewPane />
    </div>
  </main>
</template>
