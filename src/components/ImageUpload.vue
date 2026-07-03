<script setup>
const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

function onFile(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => emit('update:modelValue', reader.result)
  reader.readAsDataURL(file)
  e.target.value = ''
}
</script>

<template>
  <div class="field">
    <label>{{ label }}</label>
    <div v-if="modelValue" class="upload-preview">
      <img :src="modelValue" :alt="label" />
      <button type="button" class="btn-link" @click="emit('update:modelValue', '')">移除</button>
    </div>
    <label v-else class="upload-box">
      <input type="file" accept="image/png,image/jpeg,image/gif" hidden @change="onFile" />
      <span>點擊上傳</span>
      <small>支援 PNG、JPG、GIF</small>
    </label>
  </div>
</template>
