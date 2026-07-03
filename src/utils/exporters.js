import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'
import { itemSubtotal } from '../composables/useQuote'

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
