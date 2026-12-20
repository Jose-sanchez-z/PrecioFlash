import { floorPrice } from './negotiation.js'
import { money } from './products.js'
export const denominations = [
  100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50,
]
export const total = (basket, min = false) =>
  basket.reduce((sum, p) => sum + (min ? floorPrice(p) : p.price), 0)
export const round = (n, step) => (step ? Math.round(n / step) * step : n)
export const paidFor = (n) =>
  Math.min(...denominations.slice(0, 6).map((d) => (Math.floor(n / d) + 1) * d))
export function breakdown(value) {
  const pieces = []
  for (const d of denominations) {
    const count = Math.floor(value / d)
    if (count) pieces.push({ d, count })
    value %= d
  }
  return { pieces, remainder: value }
}
export function discount(basket, rule) {
  if (!rule.active) return 0
  const prices = basket
    .filter((p) => !rule.categories || rule.categories.includes(p.category))
    .map((p) => p.price)
    .sort((a, b) => a - b)
  const { n, m, pct } = rule.params
  if (prices.length < n) return 0
  if (rule.type === 'nxm')
    return prices
      .slice(0, Math.floor(prices.length / n) * (n - m))
      .reduce((a, b) => a + b, 0)
  const base =
    rule.type === 'pct_nth' ? prices[n - 1] : prices.reduce((a, b) => a + b, 0)
  return Math.round((base * pct) / 100)
}
export function checkout(basket, rules = [], step = 0) {
  const subtotal = total(basket)
  let saving = 0,
    best
  for (const rule of rules) {
    const amount = discount(basket, rule)
    if (amount > saving) {
      best = rule
      saving = amount
    }
  }
  const due = round(subtotal - saving, step),
    paid = paidFor(due)
  const lines = [
    'Subtotal: ' +
      basket.map((p) => money(p.price)).join(' + ') +
      ' = ' +
      money(subtotal),
  ]
  if (best) {
    const { n, m, pct } = best.params
    lines.push(
      best.name +
        ' · ' +
        (best.type === 'nxm'
          ? n + '×' + m
          : pct +
            ' % ' +
            (best.type === 'pct_nth'
              ? 'en la prenda ' + n + ' por precio ascendente'
              : 'desde ' + n + ' prendas')) +
        ' → −' +
        money(saving) +
        ' = ' +
        money(subtotal - saving),
    )
  }
  if (step) lines.push('Redondeo a ' + money(step) + ' → ' + money(due))
  lines.push(
    'Vuelto: ' + money(paid) + ' − ' + money(due) + ' = ' + money(paid - due),
  )
  return { subtotal, saving, due, paid, change: paid - due, lines }
}
