<script setup>
import { useQuote } from '../composables/useQuote'
import ImageUpload from './ImageUpload.vue'

const { state } = useQuote()
</script>

<template>
  <section class="card">
    <h2>報價人員資料</h2>
    <div class="field">
      <label>報價公司/人員 <span class="req">*</span></label>
      <input v-model="state.vendor.name" type="text" placeholder="請輸入報價人員" />
      <p v-if="!state.vendor.name.trim()" class="error">報價公司/人員不得為空</p>
    </div>
    <div class="field">
      <label>統一編號</label>
      <input v-model="state.vendor.taxId" type="text" placeholder="請輸入統一編號" />
    </div>
    <div class="field">
      <label>E-mail</label>
      <input v-model="state.vendor.email" type="email" placeholder="請輸入電子信箱" />
    </div>
    <div class="field">
      <label>聯絡電話</label>
      <div class="row">
        <input v-model="state.vendor.phone" type="tel" placeholder="09xx-xxx-xxx 或 0x-xxxx-xxxx" />
        <input v-model="state.vendor.ext" type="text" class="w-narrow" placeholder="分機" />
      </div>
    </div>
    <label class="toggle">
      <input v-model="state.vendor.showMore" type="checkbox" />
      LOGO、發票章、地址
    </label>
    <template v-if="state.vendor.showMore">
      <ImageUpload v-model="state.vendor.logo" label="公司 LOGO" />
      <ImageUpload v-model="state.vendor.stamp" label="公司發票章" />
      <div class="field">
        <label>公司地址</label>
        <input v-model="state.vendor.address" type="text" placeholder="請輸入地址" />
      </div>
    </template>
    <div class="row">
      <div class="field grow">
        <label>報價日期</label>
        <input v-model="state.quoteDate" type="date" />
      </div>
      <div class="field grow">
        <label>有效日期</label>
        <input v-model="state.validUntil" type="date" />
      </div>
    </div>
  </section>
</template>
