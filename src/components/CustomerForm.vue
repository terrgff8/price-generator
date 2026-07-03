<script setup>
import { useQuote } from '../composables/useQuote'
import ImageUpload from './ImageUpload.vue'

const { state } = useQuote()
</script>

<template>
  <section class="card">
    <h2>客戶資料</h2>
    <div class="field">
      <label>客戶名稱 <span class="req">*</span></label>
      <input v-model="state.customer.name" type="text" placeholder="請輸入客戶名稱" />
      <p v-if="!state.customer.name.trim()" class="error">客戶名稱不得為空</p>
    </div>
    <div class="field">
      <label>統一編號</label>
      <input v-model="state.customer.taxId" type="text" placeholder="請輸入統一編號" />
    </div>
    <label class="toggle">
      <input v-model="state.customer.showMore" type="checkbox" />
      LOGO、聯絡人、電話、地址
    </label>
    <template v-if="state.customer.showMore">
      <ImageUpload v-model="state.customer.logo" label="客戶 LOGO" />
      <div class="field">
        <label>聯絡人</label>
        <input v-model="state.customer.contact" type="text" placeholder="請輸入聯絡人姓名" />
      </div>
      <div class="field">
        <label>聯絡電話</label>
        <div class="row">
          <input v-model="state.customer.phone" type="tel" placeholder="09xx-xxx-xxx 或 0x-xxxx-xxxx" />
          <input v-model="state.customer.ext" type="text" class="w-narrow" placeholder="分機" />
        </div>
      </div>
      <div class="field">
        <label>E-mail</label>
        <input v-model="state.customer.email" type="email" placeholder="請輸入電子信箱" />
      </div>
      <div class="field">
        <label>地址</label>
        <input v-model="state.customer.address" type="text" placeholder="請輸入地址" />
      </div>
    </template>
  </section>
</template>
