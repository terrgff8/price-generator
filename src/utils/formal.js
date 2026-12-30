const DIGITS = '零壹貳參肆伍陸柒捌玖'
const UNITS = ['', '拾', '佰', '仟']
const GROUPS = ['', '萬', '億', '兆']

export function toChineseAmount(n) {
  const s = String(Math.round(Number(n) || 0))
  if (s === '0') return '零'
  let out = ''
  let zero = false
  let groupHasDigit = false
  for (let i = 0; i < s.length; i++) {
    const pos = s.length - 1 - i
    if (s[i] === '0') {
      zero = true
    } else {
      if (zero && out) out += '零'
      zero = false
      groupHasDigit = true
      out += DIGITS[s[i]] + UNITS[pos % 4]
    }
    if (pos % 4 === 0 && groupHasDigit) {
      out += GROUPS[pos / 4]
      groupHasDigit = false
      zero = false
    }
  }
  return out
}

export function toRocDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `中華民國${y - 1911}年${m}月${d}日`
}

export function fmtPlain(n) {
  return (Number(n) || 0).toLocaleString('zh-TW', { maximumFractionDigits: 2 })
}

function phoneText(party) {
  if (!party.phone) return ''
  return party.ext ? `${party.phone} 分機 ${party.ext}` : party.phone
}

function taxRowLabel(quote) {
  if (quote.taxType === 'vat') return '營業稅（5%）'
  if (quote.taxType === 'none') return '稅額（免稅）'
  if (quote.taxType === 'nhi') return '二代健保（2.11%）'
  return `稅額（${Number(quote.customTaxRate) || 0}%）`
}

export function buildFormal(quote, totals, itemSubtotal) {
  const { customer, vendor } = quote
  const info = [
    [['機關名稱', customer.name], ['廠商名稱', vendor.name]],
    [['統一編號', customer.taxId], ['統一編號', vendor.taxId]],
    [['聯絡人', customer.contact]],
    [['電話', phoneText(customer)], ['電話', phoneText(vendor)]],
    [['電子郵件', customer.email], ['電子郵件', vendor.email]],
    [['地址', customer.address], ['地址', vendor.address]],
    [['報價日期', toRocDate(quote.quoteDate)], ['有效期限', toRocDate(quote.validUntil)]],
  ].filter((row, i) => i === 0 || row.some(([, value]) => value))

  const hasCategory = quote.items.some((it) => it.category.trim())
  const hasAllowance = quote.items.some((it) => Number(it.allowance))
  const columns = [
    { label: '項次', kind: 'index', width: '50px', value: (it, i) => i + 1 },
    hasCategory && { label: '類別', kind: 'category', width: '84px', value: (it) => it.category },
    { label: '項目名稱', kind: 'name', value: (it) => it.name },
    { label: '單位', kind: 'unit', width: '52px', value: (it) => it.unit },
    { label: '數量', kind: 'num', width: '60px', value: (it) => Number(it.qty) || 0 },
    { label: '單價', kind: 'num', width: '90px', value: (it) => Number(it.price) || 0 },
    hasAllowance && { label: '折讓', kind: 'num', width: '72px', value: (it) => Number(it.allowance) || 0 },
    { label: '金額', kind: 'num', width: '96px', value: (it) => itemSubtotal(it) },
  ].filter(Boolean)
  const rows = quote.items.map((it, i) => columns.map((c) => c.value(it, i)))

  const sums = [['合計', totals.itemsTotal]]
  if (totals.discountAmount > 0) {
    sums.push(['折扣', -totals.discountAmount], ['折扣後金額', totals.preTaxTotal])
  }
  if (quote.taxType) sums.push([taxRowLabel(quote), totals.taxAmount])
  const grandTotal = Math.round(totals.grandTotal)
  sums.push([quote.taxType === 'vat' ? '總價（含營業稅）' : '總價', grandTotal])

  const remarks = [
    ['付款條件', quote.paymentTerms],
    ['備註', quote.notes],
  ].filter(([, text]) => text.trim())

  return {
    info,
    columns,
    rows,
    sums,
    grandText: `新臺幣${toChineseAmount(grandTotal)}元整`,
    remarks,
  }
}
