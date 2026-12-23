export const uid = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
const format = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
export const money = (value) => '$' + format.format(value)
export function parsePrice(value, thousands = true) {
  const raw = String(value)
  if (!/^\d+$/.test(raw)) return null
  const n = Number(raw) * (thousands && raw.length < 3 ? 1000 : 1)
  return Number.isSafeInteger(n) ? n : null
}
export const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1]
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j])),
      )
    row = next
  }
  return row[b.length]
}
export function duplicate(products, p) {
  const a = normalize(p.name),
    tokens = new Set(a.split(' '))
  return products.find((q) => {
    if (
      (p.id && q.id === p.id) ||
      q.archived ||
      normalize(q.category) !== normalize(p.category)
    )
      return false
    const b = normalize(q.name),
      other = new Set(b.split(' '))
    const dice =
      (2 * [...tokens].filter((t) => other.has(t)).length) /
      (tokens.size + other.size)
    const length = Math.max(a.length, b.length)
    return (
      a === b ||
      dice >= 0.8 ||
      (Math.abs(a.length - b.length) <= length * 0.22 &&
        distance(a, b) <= length * 0.22)
    )
  })
}
export const amount = (n) =>
  Number.isSafeInteger(n) && n > 0 && n <= 999999999999
export function validPrices(p) {
  return (
    amount(p.price) &&
    (p.minState === 'set'
      ? amount(p.minPrice) && p.minPrice <= p.price
      : ['none', 'unknown'].includes(p.minState) && p.minPrice === null)
  )
}
export const validProduct = (p) =>
  !!(
    typeof p.name === 'string' &&
    normalize(p.name) &&
    typeof p.category === 'string' &&
    normalize(p.category) &&
    validPrices(p)
  )
export const minimum = (p) =>
  p.minState === 'none'
    ? 'Precio fijo'
    : p.minState === 'unknown'
      ? 'Por confirmar'
      : money(p.minPrice)
export const margin = (p) =>
  p.minState === 'set' && validPrices(p)
    ? 'Máx. descuento: ' +
      money(p.price - p.minPrice) +
      ' · ' +
      Math.round(100 * (1 - p.minPrice / p.price)) +
      ' %'
    : ''
export const pending = (p) => p.uncertain || p.minState === 'unknown'
export const active = (s) => s.products.filter((p) => !p.archived)
export const categories = (products) => [
  ...new Set(products.map((p) => p.category)),
]
export function saveProduct(s, fields, today, at = Date.now()) {
  if (!validProduct(fields)) throw Error('Revisa los datos del producto.')
  const old = s.products.find((p) => p.id === fields.id)
  if (!old) {
    if (fields.id) throw Error('El producto ya no existe.')
    s.products.unshift({
      ...fields,
      id: uid(),
      archived: false,
      createdAt: at,
      updatedAt: at,
      history: [],
    })
    day(s, today).added++
    return
  }
  const price = old.price !== fields.price,
    min = old.minState !== fields.minState || old.minPrice !== fields.minPrice
  if (price || min) {
    old.history.unshift({
      at,
      price: old.price,
      minState: old.minState,
      minPrice: old.minPrice,
    })
    old.history.length = Math.min(old.history.length, 20)
    if (price) delete s.reviews[old.id + ':price']
    if (min) delete s.reviews[old.id + ':min']
  }
  Object.assign(old, fields, { updatedAt: at })
}
export function removeProduct(s, id) {
  s.products = s.products.filter((p) => p.id !== id)
  for (const [key, ids] of Object.entries(s.guideStudy?.links || {})) {
    const rest = ids.filter((pid) => pid !== id)
    if (rest.length) s.guideStudy.links[key] = rest
    else delete s.guideStudy.links[key]
  }
  for (const facet of ['price', 'min']) delete s.reviews[id + ':' + facet]
  s.attempts = s.attempts.filter((a) => a.productId !== id)
}
export function rename(s, from, to) {
  for (const p of s.products) if (p.category === from) p.category = to
  for (const rule of s.promotions)
    if (rule.categories)
      rule.categories = [
        ...new Set(rule.categories.map((c) => (c === from ? to : c))),
      ]
}
export const day = (s, key) =>
  (s.activity[key] ??= { answered: 0, correct: 0, added: 0 })
