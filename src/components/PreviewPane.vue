<script setup>
import { computed, ref } from 'vue'
import { useQuote } from '../composables/useQuote'
import { exportImage, exportPdf, exportExcel } from '../utils/exporters'
import { sanitizeFilename } from '../utils/format'
import TemplateClassic from './templates/TemplateClassic.vue'
import TemplateDetailed from './templates/TemplateDetailed.vue'
import TemplateSideBySide from './templates/TemplateSideBySide.vue'

const {
  state,
  isReady,
  snapshot,
  itemsTotal,
  discountAmount,
  preTaxTotal,
  taxAmount,
  grandTotal,
  taxLabel,
} = useQuote()

const templates = [
  { value: 'classic', label: '一般版', comp: TemplateClassic },
  { value: 'detailed', label: '詳細版', comp: TemplateDetailed },
  { value: 'side', label: '並排版', comp: TemplateSideBySide },
]
const current = computed(() => templates.find((t) => t.value === state.template)?.comp || TemplateClassic)

const paperRef = ref(null)
const busy = ref(false)

const filename = computed(() =>
  sanitizeFilename(`報價單_${state.customer.name.trim() || '未命名'}_${state.quoteDate}`)
)

async function doExport(kind) {
  if (!isReady.value || busy.value) return
  busy.value = true
  try {
    if (kind === 'png') await exportImage(paperRef.value, filename.value)
    else if (kind === 'pdf') await exportPdf(paperRef.value, filename.value)
    else if (kind === 'xlsx')
      exportExcel(
        snapshot(),
        {
          itemsTotal: itemsTotal.value,
          discountAmount: discountAmount.value,
          preTaxTotal: preTaxTotal.value,
          taxAmount: taxAmount.value,
          grandTotal: grandTotal.value,
          taxLabel: taxLabel.value,
        },
        filename.value
      )
  } catch (err) {
    console.error(err)
    alert('匯出失敗，請再試一次。')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="card preview-pane">
    <div class="preview-toolbar">
      <h2>即時預覽</h2>
      <div class="template-picker">
        <button
          v-for="t in templates"
          :key="t.value"
          type="button"
          class="pill"
          :class="{ active: state.template === t.value }"
          @click="state.template = t.value"
        >
          {{ t.label }}
        </button>
      </div>
      <p v-if="!isReady" class="hint warn">請先完成必填欄位後才能匯出報價單</p>
      <div class="export-buttons">
        <button type="button" class="btn" :disabled="!isReady || busy" @click="doExport('pdf')">匯出 PDF</button>
        <button type="button" class="btn" :disabled="!isReady || busy" @click="doExport('png')">匯出圖片</button>
        <button type="button" class="btn" :disabled="!isReady || busy" @click="doExport('xlsx')">匯出 Excel</button>
      </div>
    </div>
    <div class="paper-wrap">
      <div ref="paperRef" class="paper">
        <component :is="current" />
      </div>
    </div>
  </section>
</template>
