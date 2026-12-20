import test from 'node:test'
import assert from 'node:assert/strict'
import {
  grade,
  review,
  initial,
  daily,
  record,
  requeue,
} from '../src/domain/srs.js'
import { choices, questionType, deck } from '../src/domain/quiz.js'
import { plus, streak } from '../src/domain/dates.js'
import { stats } from '../src/domain/stats.js'
import { emptyState } from '../src/data/backup.js'
const today = '2025-12-31',
  r = initial(today)
test('calificaciones y límites de tiempo', () => {
  assert.deepEqual(
    [grade(false, 100), ...[2999, 3000, 8000, 8001].map((t) => grade(true, t))],
    [1, 4, 3, 3, 2],
  )
  assert.equal(review(r, 4, today).interval, 3)
  const first = review(r, 3, today),
    second = review(first, 3, today)
  assert.equal(first.due, '2026-01-01')
  assert.equal(second.interval, 3)
  assert.equal(review(second, 3, today).interval, 8)
  assert.equal(review(second, 4, today).interval, 10)
  assert.equal(review(second, 4, today).ease, 2.65)
  assert.equal(review(second, 2, today).interval, 4)
  assert.equal(review(second, 2, today).ease, 2.35)
  assert.equal(review(r, 2, today).interval, 1)
  assert.deepEqual(review({ ...second, ease: 1.4 }, 1, today), {
    ...r,
    ease: 1.3,
    lapses: 1,
  })
  assert.equal(plus('2024-02-28', 2), '2024-03-01')
  assert.deepEqual(requeue([1], 2, false), [1, 2])
  assert.deepEqual(requeue([1], 2, true), [1])
  assert.equal(questionType(first, 'auto'), 'choice')
  assert.equal(questionType(second, 'auto'), 'type')
})
const p = {
  id: 'a',
  price: 45000,
  minState: 'set',
  minPrice: 42000,
  category: 'C',
}
test('límite diario por faceta, vencidas y estadísticas', () => {
  const s = emptyState()
  s.products = [p]
  s.settings.newPerDay = 1
  const [card] = deck(s, 'daily', [p], today)
  const at = new Date(today + 'T12:00').getTime()
  record(s, card, 'daily', 1, false, 500, at)
  assert.deepEqual(daily(s, today), { due: [card], fresh: [] })
  record(s, card, 'daily', 45000, true, 3500, at)
  assert.equal(daily(s, today).fresh.length, 0)
  assert.equal(daily(s, plus(today, 1)).fresh.length, 1)
  s.reviews['a:price'].interval = 14
  assert.deepEqual(stats(s, [p]), {
    mastered: 50,
    accuracy: 50,
    seconds: '2.0',
    hardest: [{ p, count: 1 }],
  })
  assert.equal(streak(s.activity, plus(today, 1)), 1)
  assert.equal(streak(s.activity, plus(today, 2)), 0)
})
test('distractores plausibles únicos', () => {
  for (const n of [1, 500, 45000, 200000]) {
    const values = choices(
      n,
      p,
      [p, { ...p, id: 'b', price: n + 1000 }],
      'price',
    )
    assert.equal(new Set(values).size, 4)
    assert.ok(
      values.includes(n) &&
        values.every((x) => x > 0 && Math.abs(x - n) <= Math.max(4, n * 0.35)),
    )
  }
})
test('mazos por estado, modo, comparación y calentamiento', () => {
  const s = emptyState()
  const fixed = {
    ...p,
    id: 'b',
    minState: 'none',
    minPrice: null,
    price: 30000,
  }
  const unknown = { ...fixed, id: 'c', minState: 'unknown' }
  const products = [p, fixed, unknown]
  const cards = (mode) => deck(s, mode, products, today)
  assert.equal(cards('warm').length, 10)
  assert.equal(cards('price').length, 3)
  assert.equal(cards('both').length, 2)
  assert.equal(cards('min').length, 2)
  assert.equal(cards('min').filter((c) => c.fixed).length, 1)
  assert.ok(
    cards('compare').every(
      (c) => c.group.filter((q) => q.price === c.p.price).length === 1,
    ),
  )
  assert.equal(cards('marathon').length, 4)
  assert.equal(cards('failed').length, 0)
  assert.equal(questionType(r, 'type'), 'type')
})
test('la cuota no se reinicia al cambiar de categoría ni incluye vencidas antiguas', () => {
  const s = emptyState(),
    tomorrow = plus(today, 1)
  s.settings.newPerDay = 1
  s.products = [p, { ...p, id: 'b', category: 'Otra' }]
  record(
    s,
    { p, facet: 'price' },
    'daily',
    45000,
    true,
    4500,
    new Date(today + 'T12:00').getTime(),
  )
  assert.equal(daily(s, today, [s.products[1]]).fresh.length, 0)
  record(
    s,
    { p, facet: 'price' },
    'daily',
    45000,
    true,
    4500,
    new Date(tomorrow + 'T09:00').getTime(),
  )
  assert.equal(daily(s, tomorrow).fresh.length, 1)
})
