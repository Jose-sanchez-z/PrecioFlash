import { daily, facets, keyOf } from './srs.js'
export const modes = {
  daily: 'Repaso de hoy',
  warm: 'Antes del turno',
  price: '¿Cuánto vale?',
  min: '¿Cuál es el mínimo?',
  both: 'Precio y mínimo',
  compare: '¿Cuál es más caro?',
  speed: 'Velocidad',
  failed: 'Solo los que fallo',
  marathon: 'Maratón',
}
export function shuffle(xs, rng = Math.random) {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export function choices(answer, p, products, facet, rng = Math.random) {
  const field = facet === 'min' ? 'minPrice' : 'price'
  const range = Math.max(4, Math.round(answer * 0.35))
  const other = products
    .filter((q) => q.id !== p.id && q.category === p.category)
    .map((q) => q[field])
  const variants = [
    1000,
    2000,
    5000,
    Math.round(answer * 0.1),
    1,
    2,
    3,
  ].flatMap((d) => [answer + d, answer - d])
  const values = [
    ...new Set([
      answer,
      ...shuffle(other, rng),
      Math.round(answer / 5000) * 5000,
      ...variants,
    ]),
  ]
  return shuffle(
    values.filter((n) => n > 0 && Math.abs(n - answer) <= range).slice(0, 4),
    rng,
  )
}
export const questionType = (review, setting) =>
  setting === 'auto' ? ((review?.reps || 0) < 2 ? 'choice' : 'type') : setting
export function deck(s, mode, products, today) {
  const all = facets(products)
  if (mode === 'daily') {
    const { due, fresh } = daily(s, today, products)
    return shuffle([...due, ...fresh])
  }
  if (mode === 'warm') {
    const strength = (c) => {
      const r = s.reviews[keyOf(c)]
      return r ? r.interval - 3 * r.lapses : 0
    }
    const weakest = shuffle(all)
      .sort((a, b) => strength(a) - strength(b))
      .slice(0, 10)
    return weakest.length
      ? Array.from({ length: 10 }, (_, i) => weakest[i % weakest.length])
      : []
  }
  if (mode === 'both')
    return shuffle(
      all.filter((c) => c.facet === 'price' && c.p.minState !== 'unknown'),
    )
  if (mode === 'compare') {
    const result = []
    for (const p of shuffle(products)) {
      const others = shuffle(products.filter((q) => q.price < p.price)).slice(
        0,
        2,
      )
      if (others.length)
        result.push({ p, facet: 'price', group: shuffle([p, ...others]) })
    }
    return result
  }
  if (mode === 'failed')
    return shuffle(
      all.filter((c) =>
        s.attempts.some(
          (a) => a.productId === c.p.id && a.facet === c.facet && !a.correct,
        ),
      ),
    )
  if (['price', 'min'].includes(mode))
    return shuffle(
      all
        .filter(
          (c) =>
            c.facet === mode || (mode === 'min' && c.p.minState === 'none'),
        )
        .map((c) => ({
          ...c,
          fixed: c.p.minState === 'none' && mode === 'min',
        })),
    )
  return shuffle(all)
}
