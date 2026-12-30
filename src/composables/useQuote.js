import { reactive, computed } from 'vue'
import { localToday } from '../utils/format'

export const TAX_OPTIONS = [
  { value: '', label: '請選擇稅別' },
  { value: 'none', label: '免稅 (0%)', rate: 0 },
  { value: 'vat', label: '營業稅 (5%)', rate: 0.05 },
  { value: 'nhi', label: '二代健保 (2.11%)', rate: 0.0211 },
  { value: 'custom', label: '自訂稅率' },
]

export function emptyItem() {
  return { category: '', name: '', price: null, qty: 1, unit: '', allowance: 0 }
}

function defaultState() {
  return {
    customer: {
      name: '',
      taxId: '',
      showMore: false,
      logo: '',
      contact: '',
      phone: '',
      ext: '',
      email: '',
      address: '',
    },
    vendor: {
      name: '',
      taxId: '',
      email: '',
      phone: '',
      ext: '',
      showMore: false,
      logo: '',
      stamp: '',
      address: '',
    },
    quoteDate: localToday(),
    validUntil: '',
    items: [emptyItem()],
    discountType: 'amount',
    discountValue: null,
    taxType: '',
    customTaxRate: null,
    paymentTerms: '',
    notes: '',
    showSignature: true,
    template: 'classic',
  }
}

const state = reactive(defaultState())

export function itemSubtotal(item) {
  return (Number(item.price) || 0) * (Number(item.qty) || 0) - (Number(item.allowance) || 0)
}

const itemsTotal = computed(() => state.items.reduce((s, it) => s + itemSubtotal(it), 0))

const discountAmount = computed(() => {
  const v = Number(state.discountValue) || 0
  if (v <= 0) return 0
  if (state.discountType === 'percent') {
    const ratio = Math.min(v, 100) / 100
    return Math.round(itemsTotal.value * (1 - ratio))
  }
  return Math.min(v, itemsTotal.value)
})

const taxRate = computed(() => {
  if (state.taxType === 'custom') return (Number(state.customTaxRate) || 0) / 100
  const opt = TAX_OPTIONS.find((o) => o.value === state.taxType)
  return opt && opt.rate ? opt.rate : 0
})

const taxLabel = computed(() => {
  if (!state.taxType) return ''
  if (state.taxType === 'custom') return `自訂 ${Number(state.customTaxRate) || 0}%`
  const opt = TAX_OPTIONS.find((o) => o.value === state.taxType)
  return opt ? opt.label : ''
})

const preTaxTotal = computed(() => Math.max(itemsTotal.value - discountAmount.value, 0))
const taxAmount = computed(() => Math.round(preTaxTotal.value * taxRate.value))
const grandTotal = computed(() => preTaxTotal.value + taxAmount.value)

const totals = computed(() => ({
  itemsTotal: itemsTotal.value,
  discountAmount: discountAmount.value,
  preTaxTotal: preTaxTotal.value,
  taxAmount: taxAmount.value,
  grandTotal: grandTotal.value,
  taxLabel: taxLabel.value,
}))

const isReady = computed(
  () =>
    state.customer.name.trim() !== '' &&
    state.vendor.name.trim() !== '' &&
    state.items.length > 0 &&
    state.items.every(
      (it) => it.name.trim() !== '' && it.price !== null && it.price !== '' && !Number.isNaN(Number(it.price))
    )
)

function addItem() {
  state.items.push(emptyItem())
}

function duplicateItem(index) {
  state.items.splice(index + 1, 0, { ...state.items[index] })
}

function removeItem(index) {
  if (state.items.length > 1) state.items.splice(index, 1)
  else state.items.splice(0, 1, emptyItem())
}

function snapshot() {
  return JSON.parse(JSON.stringify(state))
}

function loadSnapshot(data) {
  const base = defaultState()
  Object.assign(base.customer, data.customer || {})
  Object.assign(base.vendor, data.vendor || {})
  const items =
    Array.isArray(data.items) && data.items.length
      ? data.items.map((it) => ({ ...emptyItem(), ...it }))
      : [emptyItem()]
  Object.assign(state, {
    ...base,
    ...data,
    customer: base.customer,
    vendor: base.vendor,
    items,
  })
}

function resetAll() {
  Object.assign(state, defaultState())
}

export function useQuote() {
  return {
    state,
    TAX_OPTIONS,
    itemSubtotal,
    itemsTotal,
    discountAmount,
    taxRate,
    taxLabel,
    preTaxTotal,
    taxAmount,
    grandTotal,
    totals,
    isReady,
    addItem,
    duplicateItem,
    removeItem,
    snapshot,
    loadSnapshot,
    resetAll,
  }
}
