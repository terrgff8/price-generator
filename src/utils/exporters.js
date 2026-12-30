import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'
import { itemSubtotal } from '../composables/useQuote'
import { buildFormal } from './formal'

async function renderCanvas(el) {
  return html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
}

export async function exportImage(el, filename) {
  const canvas = await renderCanvas(el)
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = `${filename}.png`
  a.click()
}

export async function exportPdf(el, filename) {
  const canvas = await renderCanvas(el)
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const pageW = 210
  const pageH = 297
  const margin = 10
  const imgW = pageW - margin * 2
  const imgH = (canvas.height * imgW) / canvas.width
  const usableH = pageH - margin * 2
  const imgData = canvas.toDataURL('image/png')

  let heightLeft = imgH
  let position = margin
  pdf.addImage(imgData, 'PNG', margin, position, imgW, imgH)
  heightLeft -= usableH
  while (heightLeft > 0) {
    pdf.addPage()
    position = margin - (imgH - heightLeft)
    pdf.addImage(imgData, 'PNG', margin, position, imgW, imgH)
    heightLeft -= usableH
  }
  pdf.save(`${filename}.pdf`)
}

export async function exportPdfByRow(el, filename) {
  const canvas = await renderCanvas(el)
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const margin = 15
  const pxPerMm = canvas.width / 210
  const scale = canvas.width / el.offsetWidth
  const top = el.getBoundingClientRect().top
  const cuts = [...el.querySelectorAll('tbody tr')].map((row) =>
    Math.round((row.getBoundingClientRect().bottom - top) * scale)
  )
  const contentEnd = cuts[cuts.length - 1]

  let start = 0
  while (start < contentEnd) {
    const offset = start === 0 ? 0 : margin
    const limit = start + Math.floor((297 - margin - offset) * pxPerMm)
    const fits = cuts.filter((y) => y > start + scale && y <= limit)
    const end = fits.length ? fits[fits.length - 1] : Math.min(limit, contentEnd)
    const slice = document.createElement('canvas')
    slice.width = canvas.width
    slice.height = end - start
    slice.getContext('2d').drawImage(canvas, 0, -start)
    if (start > 0) pdf.addPage()
    pdf.addImage(slice.toDataURL('image/png'), 'PNG', 0, offset, 210, slice.height / pxPerMm)
    start = end >= contentEnd ? contentEnd : end - scale
  }
  pdf.save(`${filename}.pdf`)
}

export function exportExcelFormal(snap, totals, filename) {
  const doc = buildFormal(snap, totals, itemSubtotal)
  const last = doc.columns.length - 1
  const mid = Math.ceil(doc.columns.length / 2) - 1
  const aoa = []
  const merges = []
  const addRow = (cells, spans = []) => {
    const row = Array(last + 1).fill('')
    cells.forEach(([col, value]) => (row[col] = value))
    spans.forEach(([from, to]) => merges.push({ s: { r: aoa.length, c: from }, e: { r: aoa.length, c: to } }))
    aoa.push(row)
  }

  addRow([[0, '報價單']], [[0, last]])
  doc.info.forEach(([left, right]) => {
    if (right)
      addRow(
        [[0, left[0]], [1, left[1]], [mid + 1, right[0]], [mid + 2, right[1]]],
        [[1, mid], [mid + 2, last]]
      )
    else addRow([[0, left[0]], [1, left[1]]], [[1, last]])
  })
  addRow([[0, '單位：新臺幣元']], [[0, last]])
  aoa.push(doc.columns.map((c) => c.label), ...doc.rows)
  doc.sums.forEach(([label, value]) => addRow([[0, label], [last, value]], [[0, last - 1]]))
  addRow([[0, `總價（大寫）：${doc.grandText}`]], [[0, last]])
  doc.remarks.forEach(([label, text]) => addRow([[0, label], [1, text]], [[1, last]]))
  if (snap.showSignature) addRow([[0, '廠商印章：'], [mid + 1, '負責人印章：']], [[0, mid], [mid + 1, last]])

  const ws = XLSX.utils.aoa_to_sheet(aoa)
  Object.values(ws).forEach((cell) => {
    if (cell && cell.t === 'n') cell.z = Number.isInteger(cell.v) ? '#,##0' : '#,##0.00'
  })
  const widths = { index: 12, category: 14, name: 30, unit: 10, num: 14 }
  ws['!cols'] = doc.columns.map((c) => ({ wch: widths[c.kind] }))
  ws['!merges'] = merges
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '報價單')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}

export function exportExcel(snap, totals, filename) {
  const header = [
    ['報價單'],
    [],
    ['客戶名稱', snap.customer.name, '', '報價公司/人員', snap.vendor.name],
    ['客戶統編', snap.customer.taxId, '', '報價方統編', snap.vendor.taxId],
    ['聯絡人', snap.customer.contact, '', 'E-mail', snap.vendor.email],
    ['報價日期', snap.quoteDate, '', '有效日期', snap.validUntil],
    [],
    ['類別', '項目', '單價', '數量', '單位', '折讓', '小計'],
  ]
  const rows = snap.items.map((it) => [
    it.category,
    it.name,
    Number(it.price) || 0,
    Number(it.qty) || 0,
    it.unit,
    Number(it.allowance) || 0,
    itemSubtotal(it),
  ])
  const footer = [
    [],
    ['', '', '', '', '', '合計', totals.itemsTotal],
  ]
  if (totals.discountAmount > 0) footer.push(['', '', '', '', '', '折扣', -totals.discountAmount])
  footer.push(['', '', '', '', '', '未稅', totals.preTaxTotal])
  footer.push(['', '', '', '', '', totals.taxLabel ? `稅額（${totals.taxLabel}）` : '稅額', totals.taxAmount])
  footer.push(['', '', '', '', '', '總計', totals.grandTotal])
  if (snap.paymentTerms) footer.push([], ['付款條件', snap.paymentTerms])
  if (snap.notes) footer.push(['備註', snap.notes])

  const ws = XLSX.utils.aoa_to_sheet([...header, ...rows, ...footer])
  ws['!cols'] = [
    { wch: 14 },
    { wch: 28 },
    { wch: 12 },
    { wch: 8 },
    { wch: 8 },
    { wch: 10 },
    { wch: 14 },
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '報價單')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}
