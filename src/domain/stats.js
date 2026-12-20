import { facets, keyOf } from './srs.js'
export function stats(s, products) {
  const cards = facets(products),
    ids = new Set(products.map((p) => p.id))
  const attempts = s.attempts.filter((a) => ids.has(a.productId))
  const percent = (n, total) => (total ? Math.round((n * 100) / total) : 0)
  const errors = new Map()
  for (const a of attempts)
    if (!a.correct) errors.set(a.productId, (errors.get(a.productId) || 0) + 1)
  return {
    mastered: percent(
      cards.filter((c) => s.reviews[keyOf(c)]?.interval >= 14).length,
      cards.length,
    ),
    accuracy: percent(
      attempts.filter((a) => a.correct).length,
      attempts.length,
    ),
    seconds: (
      attempts.reduce((n, a) => n + a.ms, 0) /
      1000 /
      (attempts.length || 1)
    ).toFixed(1),
    hardest: products
      .filter((p) => errors.has(p.id))
      .map((p) => ({ p, count: errors.get(p.id) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10),
  }
}
