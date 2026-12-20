import { dateKey, plus } from './dates.js'
import { active, day } from './products.js'
export const thresholds = { fast: 3000, slow: 8000 }
export const grade = (correct, ms) =>
  !correct ? 1 : ms > thresholds.slow ? 2 : ms < thresholds.fast ? 4 : 3
export const initial = (today) => ({
  ease: 2.5,
  interval: 0,
  due: today,
  reps: 0,
  lapses: 0,
  last: 0,
  ms: 0,
})
export function review(previous, rating, today) {
  const r = { ...previous }
  switch (rating) {
    case 1:
      r.lapses++
      r.reps = 0
      r.interval = 0
      r.ease = Math.max(1.3, r.ease - 0.2)
      break
    case 2:
      r.interval = Math.max(1, Math.round(r.interval * 1.2))
      r.ease = Math.max(1.3, r.ease - 0.15)
      break
    case 3:
      r.interval = !r.reps
        ? 1
        : r.reps === 1
          ? 3
          : Math.round(r.interval * r.ease)
      r.reps++
      break
    case 4:
      r.interval = !r.reps ? 3 : Math.round(r.interval * r.ease * 1.3)
      r.ease += 0.15
      r.reps++
      break
    default:
      throw Error('Calificación inválida')
  }
  r.due = plus(today, r.interval)
  return r
}
export const keyOf = ({ p, facet }) => p.id + ':' + facet
export function facets(products) {
  return products.flatMap((p) =>
    (p.minState === 'set' ? ['price', 'min'] : ['price']).map((facet) => ({
      p,
      facet,
    })),
  )
}
export function daily(s, today, products = active(s)) {
  const seen = new Map()
  for (const a of s.attempts) {
    const k = a.productId + ':' + a.facet
    if (
      !seen.has(k) &&
      s.reviews[k] &&
      a.mode !== 'compare' &&
      !(a.mode === 'min' && a.facet === 'price')
    )
      seen.set(k, dateKey(new Date(a.at)))
  }
  const used = [...seen.values()].filter((d) => d === today).length
  const cards = facets(products)
  const due = cards.filter((c) => s.reviews[keyOf(c)]?.due <= today)
  const fresh = cards
    .filter((c) => !s.reviews[keyOf(c)])
    .slice(0, Math.max(0, s.settings.newPerDay - used))
  return { due, fresh }
}
export function record(
  s,
  { p, facet },
  mode,
  given,
  correct,
  ms,
  at,
  spaced = true,
) {
  const today = dateKey(new Date(at)),
    k = p.id + ':' + facet
  const current = s.products.find((q) => q.id === p.id)
  if (
    !current ||
    current.price !== p.price ||
    current.minPrice !== p.minPrice ||
    current.minState !== p.minState
  )
    throw Error('El producto cambió. Reinicia la sesión.')
  if (spaced)
    s.reviews[k] = {
      ...review(s.reviews[k] || initial(today), grade(correct, ms), today),
      last: at,
      ms,
    }
  const activity = day(s, today)
  activity.answered++
  if (correct) activity.correct++
  s.attempts.push({ at, productId: p.id, facet, mode, correct, ms, given })
  s.attempts = s.attempts.slice(-3000)
}
export function requeue(queue, card, correct) {
  return correct ? queue : [...queue, card]
}
