import { emptyStudy } from '../src/data/study.js'
import 'fake-indexeddb/auto'
import localforage from 'localforage'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { garments } from '../src/data/garments.js'
import {
  catalog,
  optionsFor,
  recordGuide,
  results,
} from '../src/domain/guide.js'
import { emptyState, validateState } from '../src/data/backup.js'
import { migrate } from '../src/data/migrations.js'
import { repository } from '../src/data/repository.js'
import { saveProduct } from '../src/domain/products.js'
import { record } from '../src/domain/srs.js'

function oldBackup() {
  const { guideAttempts, guideNotes, guideStudy, ...old } = emptyState()
  old.version = 1
  old.revision = 9
  old.settings.theme = 'light'
  saveProduct(
    old,
    {
      name: 'Prueba',
      category: 'Ejemplo',
      code: '',
      description: '',
      price: 45000,
      minState: 'none',
      minPrice: null,
      uncertain: false,
    },
    '2026-01-10',
  )
  record(
    old,
    { p: old.products[0], facet: 'price' },
    'daily',
    45000,
    true,
    4800,
    new Date('2026-01-10T12:00:00').getTime(),
  )
  return old
}
test('cobertura del PDF por página y recursos locales', () => {
  assert.equal(new Set(garments.map((g) => g.id)).size, 197)
  assert.deepEqual(
    [2, 3, 7, 20].map((page) => garments.filter((g) => g.page === page).length),
    [9, 7, 9, 8],
  )
  assert.equal(new Set(garments.map((g) => g.image)).size, 195)
  for (const g of garments) {
    for (const key of [
      'name',
      'description',
      'phrase',
      'sizes',
      'presentation',
    ])
      assert.ok(g[key].trim())
    const root = new URL('../src/assets/garments/', import.meta.url)
    assert.match(
      readFileSync(new URL('svg/' + g.image + '.svg', root), 'utf8'),
      /<svg /,
    )
    const bytes = readFileSync(new URL(g.image + '.webp', root))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }
})
test('cada pregunta ofrece cuatro ilustraciones distintas y una respuesta en su categoría', () => {
  for (const g of garments) {
    for (const rng of [() => 0, () => 0.48, () => 0.999]) {
      const options = optionsFor(g, rng)
      assert.equal(options.length, 4)
      assert.equal(new Set(options.map((o) => o.image)).size, 4)
      assert.ok(
        options.includes(g) && options.every((o) => o.section === g.section),
      )
      if (g.image === 'v')
        assert.ok(
          !options.some((o) => ['profundo', 'cruzado'].includes(o.image)),
        )
    }
  }
})
test('migración v1 conserva los datos y rechaza respaldos mezclados o dañados', () => {
  const old = oldBackup(),
    copy = structuredClone(old)
  const migrated = migrate(old)
  assert.deepEqual(old, copy)
  assert.deepEqual(migrated, {
    ...old,
    version: 2,
    guideAttempts: [],
    guideNotes: {},
    guideStudy: emptyStudy(),
  })
  assert.deepEqual(migrate(migrated), migrated)
  for (const extra of [
    { products: [] },
    { version: 2 },
    { guideNotes: {} },
    { guideAttempts: [] },
    { version: 4 },
  ])
    assert.throws(() => migrate({ ...old, ...extra }))
})
test('progreso independiente, último resultado y máximo de 3000 respuestas', () => {
  const s = migrate(oldBackup())
  const [a, b] = catalog('neck')
  for (let n = 0; n < 3000; n++) recordGuide(s, a.id, b.id, n)
  assert.equal(results(s.guideAttempts).get(a.id), false)
  recordGuide(s, a.id, a.id, 3000)
  assert.equal(results(s.guideAttempts).get(a.id), true)
  assert.equal(s.guideAttempts[0].at, 1)
  assert.equal(s.guideAttempts.length, 3000)
  assert.equal(s.attempts.length, 1)
  assert.equal(Object.keys(s.reviews).length, 1)
  assert.equal(s.activity['2026-01-10'].answered, 1)
  assert.ok(validateState(s))
})
test('validación estricta de variantes e intentos de guía', () => {
  const s = emptyState()
  const [a, b] = catalog('jeans')
  const note = { phrase: 'Un tubito', presentation: 'Por unidad', sizes: '8' }
  s.guideNotes[a.id] = [note]
  recordGuide(s, a.id, b.id, 10)
  assert.deepEqual(migrate(s), s)
  for (const bad of [
    { id: 'ajeno' },
    { at: -1 },
    { choice: 'm-v' },
    { choice: 'inventado' },
    { extra: true },
  ]) {
    assert.ok(
      !validateState({
        ...s,
        guideAttempts: [{ ...s.guideAttempts[0], ...bad }],
      }),
    )
  }
  for (const bad of [
    { phrase: '' },
    { sizes: 5 },
    { extra: null },
    { presentation: ' ' },
  ])
    assert.ok(
      !validateState({ ...s, guideNotes: { [a.id]: [{ ...note, ...bad }] } }),
    )
  assert.ok(!validateState({ ...s, guideNotes: { inventado: [note] } }))
})
test('IndexedDB migra al escribir, recupera la revisión previa y protege versiones futuras', async () => {
  const name = 'test-guide',
    db = localforage.createInstance({ name }),
    repo = repository(name)
  await db.setItem('state', oldBackup())
  const s = await repo.read()
  assert.equal(s.version, 2)
  await repo.change((next) => recordGuide(next, 'm-v', 'm-v'))
  assert.equal((await db.getItem('state')).revision, 10)
  await db.setItem('state', { version: 2 })
  assert.deepEqual(await repo.read(), s)
  await db.setItem('state', { version: 3 })
  await assert.rejects(repo.read())
})

import { references } from '../src/data/guideContent.js'
import { searchGuide } from '../src/domain/guideSearch.js'
import { sections } from '../src/data/garments.js'

test('cobertura por página de las fichas, colores, atención y diccionario', () => {
  const expected = [
    9, 7, 8, 9, 7, 9, 3, 9, 1, 9, 7, 6, 9, 1, 9, 6, 6, 6, 8, 5, 7, 9, 9,
  ]
  assert.deepEqual(
    expected.map((_, i) => garments.filter((g) => g.page === i + 2).length),
    expected,
  )
  assert.equal(references.colores.colors.length, 24)
  for (const c of references.colores.colors)
    assert.match(c.hex, /^#[a-f0-9]{6}$/)
  const rows = Object.values(references).flatMap((t) => t.rows || [])
  assert.deepEqual(
    [26, 27, 28, 29, 30, 31, 32].map(
      (page) => rows.filter((r) => r.page === page).length,
    ),
    [11, 8, 5, 8, 6, 33, 25],
  )
  for (const { name, description } of rows)
    assert.ok(name.trim() && description.trim())
  for (const g of garments) assert.ok(sections[g.section])
})
test('buscador sin tildes, con sinónimos, filtros por palabras y notas propias', () => {
  for (const [q, expected] of [
    ['CACHÚCHA', 'Gorra'],
    ['chompa', 'Chaqueta'],
    ['manga abullonada', 'Bombacha'],
    ['camiseta cuello v hombre', 'Camiseta cuello V'],
    ['un top sin tiritas', 'Strapless'],
    ['pitillo mujer', 'Skinny (entubado)'],
    ['pantalones caballero', 'Pantalón de dril (chino)'],
    ['lycra', 'Leggings'],
    ['medias que no se vean', 'Tobilleras y baletas'],
    ['buzo con capucha', 'Buzo con capota'],
    ['gingham', 'Vichy'],
  ])
    assert.ok(
      searchGuide(q).cards.some((g) => g.name === expected),
      q,
    )
  assert.equal(
    searchGuide('de paseo', {
      'm-v': [{ phrase: 'Top de paseo', sizes: 'S', presentation: 'Unidad' }],
    }).cards[0].id,
    'm-v',
  )
  assert.equal(searchGuide('   ').count, 0)
  assert.equal(searchGuide('nuncaexiste').count, 0)
})
test('busca términos y frases de servicio en las tablas', () => {
  for (const [q, key, name] of [
    ['me quedó apretado', 'ajuste', 'Me queda apretado / forrado'],
    ['quiero cambiarlo', 'cambios', 'Cambio por gusto, talla o color'],
    ['no se mi talla', 'respeto', 'No sabe la talla'],
    ['turqui', 'colores', 'Turquí (azul oscuro)'],
    ['ruedo', 'diccionario', 'Basta o dobladillo'],
    ['cuidar el inventario', 'cambios', 'Cuidar el inventario'],
  ]) {
    const found = searchGuide(q).groups.find((g) => g.key === key)
    assert.ok(
      found && (found.rows || found.colors).some((r) => r.name === name),
      q,
    )
  }
})
