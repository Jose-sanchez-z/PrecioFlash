import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { extraGarments, extraSections } from '../src/data/extras.js'
import { garments, byId } from '../src/data/garments.js'
import { lessons } from '../src/data/study.js'
import { emptyState } from '../src/data/backup.js'
import { migrate } from '../src/data/migrations.js'
import { recordGuide, catalog } from '../src/domain/guide.js'
import { searchGuide } from '../src/domain/guideSearch.js'
import { round } from '../src/domain/lessons.js'
test('la ampliación separa las seis secciones extra y las 159 fichas del PDF', () => {
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(extraSections).map((k) => [k, catalog(k).length]),
    ),
    { sport: 6, kids: 5, footwear: 8, accessories: 8, formal: 6, season: 5 },
  )
  const pdf = garments.filter((g) => !g.extra)
  assert.equal(pdf.length, 159)
  assert.equal(new Set(pdf.map((g) => g.image)).size, 157)
  assert.equal(extraGarments.length, 38)
  for (const item of extraGarments) {
    assert.equal(item.audience, 'Extra')
    assert.equal(item.page, undefined)
    assert.ok(item.extra && item.tip && item.source)
    assert.equal(item, byId.get(item.id))
    assert.ok(item.image.startsWith('extra-'))
    const webp = readFileSync(
      new URL(
        '../src/assets/garments/' + item.image + '.webp',
        import.meta.url,
      ),
    )
    assert.equal(webp.toString('ascii', 12, 16), 'VP8 ')
    assert.equal(webp.readUInt16LE(26), 480)
    assert.equal(webp.readUInt16LE(28), 400)
  }
})
test('términos colombianos y búsquedas sin tildes del contenido extra', () => {
  for (const [query, slug] of [
    ['mochila', 'morral'],
    ['muda', 'conjunto'],
    ['manilla', 'pulsera'],
    ['chancletas', 'chancla'],
    ['tacon corrido', 'cuna'],
    ['zuecos', 'zueco'],
    ['crocs', 'zueco'],
    ['pajarita', 'corbatin'],
    ['dri fit', 'dry'],
    ['body de bebe', 'body'],
    ['primera comunion', 'comunion'],
    ['graduacion', 'grados'],
    ['clima calido', 'calor'],
    ['pintas de diciembre', 'diciembre'],
    ['tierra fria', 'frio'],
    ['tallas de bebe', 'mameluco'],
  ]) {
    assert.ok(
      searchGuide(query).cards.some((g) => g.id === 'extra-' + slug),
      query,
    )
  }
})
test('las nuevas etapas se añaden después de las nueve originales y se respaldan sin tocar precios', () => {
  assert.equal(lessons[8].mode, 'conversation')
  const s = emptyState()
  s.guideStudy.best[8] = 100
  for (const lesson of [9, 10, 11]) {
    const questions = round({ lesson })
    assert.equal(questions.length, 8)
    for (const q of questions) {
      assert.ok(q.target.extra)
      recordGuide(s, q.target.id, q.target.id)
    }
    s.guideStudy.best[lesson] = 100
  }
  s.guideStudy.favorites.push('extra-licra')
  s.guideNotes['extra-licra'] = [
    { phrase: 'Licra con bolsillo', presentation: 'Par', sizes: 'M' },
  ]
  assert.deepEqual(migrate(s), s)
  assert.deepEqual(s.attempts, [])
  assert.deepEqual(s.reviews, {})
})
