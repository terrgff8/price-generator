import { ref } from 'vue'

const KEY = 'price-generator-history'
const MAX = 10

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const records = ref(load())

function persist() {
  localStorage.setItem(KEY, JSON.stringify(records.value))
}

export function useHistory() {
  function save(snapshot) {
    const prev = records.value
    const rec = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      savedAt: new Date().toLocaleString('zh-TW', { hour12: false }),
      label: `${snapshot.customer.name || '未命名'}｜${snapshot.quoteDate}`,
      data: snapshot,
    }
    records.value = [rec, ...prev].slice(0, MAX)
    try {
      persist()
      return true
    } catch {
      records.value = prev
      alert('儲存失敗：瀏覽器儲存空間不足。若有上傳圖片，請改用較小的圖檔後再試。')
      return false
    }
  }

  function remove(id) {
    records.value = records.value.filter((r) => r.id !== id)
    persist()
  }

  return { records, save, remove, MAX }
}
