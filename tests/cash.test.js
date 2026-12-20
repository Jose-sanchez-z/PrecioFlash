import test from 'node:test'
import assert from 'node:assert/strict'
import { accept, offerFor } from '../src/domain/negotiation.js'
import {
  total,
  breakdown,
  checkout,
  discount,
  paidFor,
  round,
} from '../src/domain/cashier.js'
const p = { price: 45000, minState: 'set', minPrice: 40000, category: 'A' },
  fixed = { price: 27000, minState: 'none', category: 'B' },
  unknown = { price: 80, minState: 'unknown' }
test('oferta, piso y precio fijo', () => {
  assert.ok(accept(p, 40000) && !accept(p, 39999))
  assert.ok(accept(fixed, 27000) && !accept(fixed, 26999))
  assert.throws(() => accept(unknown, 900))
  assert.equal(
    offerFor(p, () => 0),
    45000,
  )
  assert.equal(
    offerFor(p, () => 0.5),
    42500,
  )
  assert.ok(offerFor(p, () => 0.7) < 40000)
  assert.equal(total([p, fixed], true), 67000)
  assert.throws(() => total([unknown], true))
})
test('redondeo, pago y vuelto óptimo', () => {
  assert.equal(round(45550, 100), 45600)
  assert.equal(paidFor(99000), 100000)
  assert.deepEqual(breakdown(157650), {
    pieces: [100000, 50000, 5000, 2000, 500, 100, 50].map((d) => ({
      d,
      count: 1,
    })),
    remainder: 0,
  })
  assert.equal(breakdown(1099).remainder, 49)
  assert.equal(checkout([p, fixed]).change, 2000)
})
test('promociones por categoría y mejor descuento no acumulable', () => {
  const a = { type: 'nxm', params: { n: 2, m: 1 }, active: true }
  const b = { type: 'pct_total', params: { n: 2, pct: 20 }, active: true }
  const basket = [p, fixed, p]
  assert.equal(discount(basket, a), 27000)
  assert.equal(discount(basket, { ...a, categories: ['A'] }), 45000)
  assert.equal(discount(basket, b), 23400)
  assert.equal(discount(basket, { ...b, type: 'pct_nth' }), 9000)
  assert.equal(discount(basket, { ...b, active: false }), 0)
  assert.equal(checkout(basket, [a, b]).due, 90000)
})
test('el desglose usa el menor número de piezas en múltiplos de $50', () => {
  const values = [
    50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000,
  ]
  const optimal = [0]
  for (let n = 50; n <= 200000; n += 50) {
    optimal[n / 50] =
      1 +
      Math.min(
        ...values.filter((v) => v <= n).map((v) => optimal[(n - v) / 50]),
      )
    const { pieces, remainder } = breakdown(n)
    assert.equal(remainder, 0)
    assert.equal(
      pieces.reduce((sum, x) => sum + x.d * x.count, 0),
      n,
    )
    assert.equal(
      pieces.reduce((sum, x) => sum + x.count, 0),
      optimal[n / 50],
    )
  }
})
