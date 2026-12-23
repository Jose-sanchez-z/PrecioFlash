import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalize,
  duplicate,
  parsePrice,
  validProduct,
  saveProduct,
} from '../src/domain/products.js'
import { emptyState, validateState } from '../src/data/backup.js'
import { migrate } from '../src/data/migrations.js'
const p = {
  name: 'Camiseta Azul',
  category: 'Ropa',
  price: 45000,
  minPrice: 40000,
  minState: 'set',
  description: '',
  code: '',
  uncertain: false,
}
test('normaliza y detecta por tokens, distancia y categoría', () => {
  assert.equal(normalize('  CAMISÉTA - AZUL!'), 'camiseta azul')
  for (const name of ['Azul camiseta', 'Camisseta azul'])
    assert.equal(duplicate([p], { ...p, name }), p)
  assert.equal(duplicate([p], { ...p, category: 'otra' }), undefined)
})
test('pesos y miles', () =>
  assert.deepEqual(
    ['45', '45000', '450', '004', '0', '2.5']
      .map((v) => parsePrice(v))
      .concat(parsePrice('45', false)),
    [45000, 45000, 450, 4, 0, null, 45],
  ))
test('mínimos', () => {
  for (const minState of ['none', 'unknown', 'set', 'otro']) {
    assert.equal(validProduct({ ...p, minState }), minState === 'set')
    assert.equal(
      validProduct({ ...p, minState, minPrice: null }),
      ['none', 'unknown'].includes(minState),
    )
  }
  for (const minPrice of [-1, 0, 45001, 1.5])
    assert.ok(!validProduct({ ...p, minPrice }))
})
test('validación, migraciones, historial y reinicio independiente', () => {
  const s = emptyState(),
    key = '2026-01-01'
  saveProduct(s, p, key)
  const id = s.products[0].id
  assert.deepEqual(migrate(s), s)
  for (const data of [
    { version: 3 },
    { revision: -1 },
    { products: [...s.products, ...s.products] },
    { settings: {} },
    { extra: 0 },
    { activity: { '2025-02-29': { added: 1, answered: 0, correct: 0 } } },
  ])
    assert.throws(() => migrate({ ...s, ...data }))
  s.reviews[id + ':min'] = {}
  s.reviews[id + ':price'] = {}
  for (let n = 1; n <= 22; n++)
    saveProduct(s, { ...p, id, price: p.price + n }, key)
  assert.deepEqual(Object.keys(s.reviews), [id + ':min'])
  assert.equal(s.products[0].history.length, 20)
  saveProduct(s, { ...p, id, minPrice: 1 }, key)
  assert.ok(validateState(s))
})
test('rechaza respaldos con tipos, referencias, horas o reglas inválidas', () => {
  const s = emptyState()
  saveProduct(s, p, '2026-03-03')
  for (const mutate of [
    (x) => (x.settings.reminders[0].time = '24:00'),
    (x) => (x.settings.workSchedule.days = [0, 0]),
    (x) => (x.products[0].price = 1.23),
    (x) =>
      (x.products[0].history = Array(21).fill({
        at: 1,
        price: 1,
        minPrice: null,
        minState: 'none',
      })),
    (x) =>
      x.promotions.push({
        id: 'a',
        name: 'x',
        type: 'nxm',
        params: { n: 2, m: 2 },
        categories: null,
        active: true,
      }),
    (x) => (x.reviews['no-existe:price'] = {}),
    (x) =>
      x.attempts.push({
        at: 0,
        productId: 'no-existe',
        facet: 'min',
        mode: 'min',
        correct: false,
        ms: 0,
        given: 1,
      }),
    (x) => (x.settings.sound = 'false'),
    (x) => (x.activity['2026-03-03'].correct = 2),
  ]) {
    const copy = structuredClone(s)
    mutate(copy)
    assert.equal(validateState(copy), false)
  }
})
