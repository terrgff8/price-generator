export function fmtMoney(n) {
  const v = Math.round(Number(n) || 0)
  return 'NT$ ' + v.toLocaleString('zh-TW')
}

export function fmtNumber(n) {
  return (Math.round(Number(n) || 0)).toLocaleString('zh-TW')
}

export function localToday() {
  const d = new Date()
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function sanitizeFilename(name) {
  return name.replace(/[\\/:*?"<>|]/g, '').trim() || '報價單'
}
