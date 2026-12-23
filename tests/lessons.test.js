import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { garments, sections } from '../src/data/garments.js'
import { references } from '../src/data/guideContent.js'
import { pronunciations } from '../src/data/pronunciations.js'
import { lessons, modes, emptyStudy } from '../src/data/study.js'
import { conversations } from '../src/data/cases.js'
import { emptyState, validateState } from '../src/data/backup.js'
import { migrate } from '../src/data/migrations.js'
import { round, recordAnswer, secondsLeft } from '../src/domain/lessons.js'
import { saveProduct, removeProduct } from '../src/domain/products.js'
import { recordGuide } from '../src/domain/guide.js'
import {
  studyLists,
  saveWord,
  findWords,
  toggle,
  linkProduct,
} from '../src/domain/notebook.js'

test('v2 de las fases 1 y 2 conserva intentos, variantes y crea un cuaderno vacío', () => {
  const { guideStudy, ...old } = emptyState()
  recordGuide(old, 'm-v', 'm-redondo', 7)
  old.guideNotes['m-v'] = [
    { phrase: 'En punta', sizes: 'M', presentation: 'unidad' },
  ]
  const s = migrate(old)
  assert.deepEqual(s, { ...old, guideStudy: emptyStudy() })
  assert.equal(old.guideStudy, undefined)
  assert.throws(() => migrate({ ...old, guideStudy: null }))
})
test('solo acepta fichas conocidas, resultados coherentes y asociaciones válidas', () => {
  const s = emptyState()
  for (const patch of [
    { favorites: ['inventada'] },
    { difficult: ['m-v', 'm-v'] },
    { links: { 'm-v': ['ajeno'] } },
    { words: [{ id: 'z', phrase: '', meaning: '' }] },
    { scores: { sizes: { correct: 2, total: 1 } } },
    { scores: { extra: { correct: 0, total: 2 } } },
    { best: { 1: 101 } },
    { best: { [lessons.length]: 50 } },
    { otros: [] },
  ])
    assert.equal(
      validateState({ ...s, guideStudy: { ...s.guideStudy, ...patch } }),
      false,
    )
})
test('palabras sin significado y edición posterior, búsqueda sin tildes', () => {
  const s = emptyState(),
    study = s.guideStudy
  saveWord(study, { phrase: '  ¿Un pantalón tubo?  ' })
  const [w] = findWords(study.words, 'pantalon')
  assert.equal(w.meaning, '')
  saveWord(study, { ...w, meaning: 'Entubado o pitillo' })
  assert.equal(study.words.length, 1)
  assert.equal(findWords(study.words, 'pitillo')[0].id, w.id)
  assert.throws(() => saveWord(study, { phrase: '  ' }))
  assert.deepEqual(migrate(s), s)
})
test('vínculos opcionales, sin modificar precios y sin referencias huérfanas al eliminar', () => {
  const s = emptyState()
  saveProduct(
    s,
    {
      name: 'Nube',
      category: 'Blusas',
      price: 25000,
      code: '',
      description: '',
      uncertain: false,
      minState: 'none',
      minPrice: null,
    },
    '2026-01-12',
  )
  const p = structuredClone(s.products[0])
  for (const key of ['m-v', 'm-redondo']) linkProduct(s.guideStudy, key, p.id)
  assert.deepEqual(s.products[0], p)
  assert.ok(validateState(s))
  linkProduct(s.guideStudy, 'm-v', p.id)
  assert.deepEqual(s.guideStudy.links, { 'm-redondo': [p.id] })
  removeProduct(s, p.id)
  assert.deepEqual(s.guideStudy.links, {})
  assert.ok(validateState(s))
})
test('errores recientes y marcas manuales conviven con el progreso por categoría', () => {
  const s = emptyState()
  toggle(s.guideStudy.favorites, 'm-v')
  recordGuide(s, 'm-v', 'm-redondo')
  assert.equal(studyLists(s).difficult.length, 1)
  recordGuide(s, 'm-v', 'm-v')
  assert.equal(studyLists(s).difficult.length, 0)
  toggle(s.guideStudy.difficult, 'm-v')
  recordGuide(s, 'm-v', 'm-v')
  const lists = studyLists(s)
  assert.deepEqual(lists.difficult, lists.favorites)
  assert.equal(lists.progress.length, 23)
  assert.equal(lists.progress[0].correct, 1)
  assert.equal(lists.progress[0].seen, 1)
})
test('las 197 fichas generan preguntas de reconocimiento y definición con cuatro opciones', () => {
  for (const card of garments)
    for (const mode of ['identify', 'picture', 'definition']) {
      const [q] = round({ mode, cards: [card] })
      assert.equal(q.options.length, 4)
      assert.equal(q.options.filter((o) => o.correct).length, 1)
      assert.equal(new Set(q.options.map((o) => o.label)).size, 4, card.id)
      assert.equal(q.options.find((o) => o.correct).card.id, card.id)
      if (mode === 'identify') assert.equal(q.image, card)
      else assert.ok(q.options.every((o) => o.images.length === 1 && o.hidden))
    }
})
test('cada conversación tiene siete pasos y explica también cada distractor', () => {
  assert.ok(conversations.length >= 3)
  conversations.forEach((c, client) => {
    const qs = round({ mode: 'conversation', client })
    assert.equal(qs.length, 7)
    qs.forEach((q, i) => {
      assert.deepEqual(
        q.prior,
        c.steps.slice(0, i).map((s) => s[1]),
      )
      assert.ok(q.context.includes(c.name) && q.context.endsWith(String(i + 1)))
      assert.ok(q.why && q.options.every((o) => o.correct || o.why))
    })
  })
})
test('todas las rondas son evaluables sin alterar intentos, actividad ni repasos de precios', () => {
  const s = emptyState()
  for (const mode of Object.keys(modes)) {
    const qs = round({ mode })
    assert.ok(qs.length)
    for (const q of qs) {
      assert.ok(q.prompt && q.why && q.options.length >= 2)
      assert.equal(
        q.options.filter((o) => o.correct).length,
        q.kind === 'outfit' ? 2 : 1,
      )
      for (const o of q.options) recordAnswer(s, q, o, mode)
    }
    assert.ok(validateState(s), mode)
  }
  assert.deepEqual(s.attempts, [])
  assert.deepEqual(s.reviews, {})
  assert.deepEqual(s.activity, {})
  assert.ok(s.guideAttempts.length)
  assert.throws(() => recordAnswer(s, round({ mode: 'sizes' })[0], {}, 'sizes'))
})
test('diseños, tonos, diferencias y pintas ofrecen la cobertura prevista', () => {
  const qs = round({ mode: 'patterns' })
  assert.equal(qs.filter((q) => !q.target).length, 24)
  assert.equal(
    new Set(qs.filter((q) => q.target).map((q) => q.target.id)).size,
    18,
  )
  for (const q of qs.filter((q) => !q.target))
    assert.equal(new Set(q.options.map((o) => o.label)).size, 4)
  const groups = round({ mode: 'differences' }).map((q) =>
    q.options.map((o) => o.card.id),
  )
  assert.ok(
    groups.some((g) =>
      ['m-skinny', 'm-recto', 'm-mom'].every((id) => g.includes(id)),
    ),
  )
  assert.ok(
    groups.some((g) =>
      ['pdf-13-04', 'pdf-13-05'].every((id) => g.includes(id)),
    ),
  )
  for (const q of round({ mode: 'outfit' }))
    assert.ok(q.options.every((o) => o.images.length === 2))
})
test('ruta con todas las categorías, conserva la mejor ronda de cada etapa', () => {
  const s = emptyState()
  assert.deepEqual(
    new Set([...lessons.flatMap((l) => l.sections || []), 'disenos']),
    new Set(Object.keys(sections)),
  )
  lessons.forEach((_, lesson) => {
    const qs = round({ lesson })
    assert.ok(qs.length >= 5)
    const q = qs.at(-1)
    for (const percent of [100, 50])
      recordAnswer(s, q, q.options[0], null, { index: lesson, percent })
    assert.equal(s.guideStudy.best[lesson], 100)
  })
  assert.ok(validateState(s))
})
test('examen variado y repaso con prioridad de errores y límite real de cinco minutos', () => {
  assert.equal(secondsLeft(1000, 1000), 300)
  assert.equal(secondsLeft(1000, 300999), 1)
  assert.equal(secondsLeft(1000, 301000), 0)
  assert.equal(secondsLeft(1000, 500000), 0)
  const exam = round({ mode: 'exam' })
  assert.equal(exam.length, 12)
  assert.ok(new Set(exam.map((q) => q.kind)).size >= 7)
  const priority = garments.slice(0, 6)
  const qs = round({ mode: 'shift', priority })
  assert.ok(priority.every((g) => qs.some((q) => q.target === g)))
})
test('cada nombre, término y color tiene un archivo MP3 local', () => {
  for (const row of [
    ...garments,
    ...references.diccionario.rows,
    ...references.colores.colors,
  ]) {
    const bytes = readFileSync(
      new URL(
        '../src/assets/voice/' + pronunciations[row.name] + '.mp3',
        import.meta.url,
      ),
    )
    assert.equal(bytes.toString('ascii', 0, 3), 'ID3')
    assert.ok(bytes.length > 500)
  }
})
