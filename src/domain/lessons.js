import { garments, byId, sections } from '../data/garments.js'
import { references } from '../data/guideContent.js'
import {
  conversations,
  difficult,
  sizes,
  outfits,
  differences,
} from '../data/cases.js'
import { lessons } from '../data/study.js'
import { optionsFor, recordGuide, catalog } from './guide.js'
import { shuffle } from './quiz.js'

export const duration = 300000
export function secondsLeft(start, now) {
  return Math.max(0, Math.ceil((start + duration - now) / 1000))
}
const pick = (xs) => shuffle(xs)[0]
const face = ['identify', 'picture', 'definition']
function visual(kind, target, compare) {
  const pool = compare
    ? shuffle(compare.slice(1).map((id) => byId.get(id)))
    : optionsFor(target)
  const image = kind === 'identify' ? target : null
  const prompt =
    compare?.[0] ??
    (image
      ? '¿Cómo se llama?'
      : kind === 'definition'
        ? target.description
        : target.name)
  return {
    kind,
    target,
    image,
    prompt,
    context: target.audience + ' · ' + sections[target.section].name,
    options: pool.map((g) => ({
      label: g.name,
      images: image ? null : [g],
      hidden: !image && !compare,
      card: g,
      correct: g.id === target.id,
      why: g.description,
    })),
    why: target.name + ' · ' + target.description,
  }
}
function swatch(color) {
  const others = shuffle(
    references.colores.colors.filter((c) => c.hex !== color.hex),
  ).slice(0, 3)
  const samples = shuffle([color, ...others])
  const showName = Math.random() < 0.5
  return {
    kind: 'patterns',
    prompt: showName
      ? '¿Cuál es el tono ' + color.name.toLowerCase() + '?'
      : '¿Cómo se llama este tono?',
    color: showName ? null : color.hex,
    options: samples.map((c) => ({
      label: c.name,
      correct: c === color,
      color: showName ? c.hex : null,
      hidden: showName,
    })),
    why:
      color.name +
      ' · Muestra de la pág. 25. Compara con la prenda real porque el tono puede variar según la marca y la luz.',
  }
}
function scenarios(kind, rows, context) {
  return rows.map(([prompt, answer, why, ...others], index) => {
    const options = [{ label: answer, correct: true }]
    if (context) {
      for (let i = 0; i < others.length; i += 2)
        options.push({ label: others[i], correct: false, why: others[i + 1] })
    } else options.push(...others.map((label) => ({ label, correct: false })))
    return {
      kind,
      prompt,
      options: shuffle(options),
      why,
      context: context && context + ' · Paso ' + (index + 1),
      prior: context ? rows.slice(0, index).map((row) => row[1]) : [],
    }
  })
}
function outfit([prompt, why, ...pairs]) {
  return {
    kind: 'outfit',
    context: pairs[0].some((id) => byId.get(id).extra)
      ? 'Extra · Armar la pinta'
      : null,
    prompt,
    why,
    options: shuffle(
      pairs.map((ids, i) => {
        const images = ids.map((id) => byId.get(id))
        return {
          images,
          label: images.map((g) => g.name).join(' + '),
          correct: i < 2,
        }
      }),
    ),
  }
}
function patterns() {
  const colors = shuffle(references.colores.colors)
  const designs = shuffle(catalog('disenos'))
  return colors.flatMap((c, i) =>
    designs[i] ? [swatch(c), visual(pick(face), designs[i])] : [swatch(c)],
  )
}
function comparison(row) {
  return visual('differences', byId.get(row[1]), row)
}
function mixed(priority) {
  const cards = [
    ...shuffle(priority),
    ...shuffle(garments.filter((g) => !priority.includes(g))),
  ]
  return shuffle([
    ...face.concat(face).map((kind, i) => visual(kind, cards[i])),
    ...patterns().slice(0, 2),
    scenarios('sizes', [pick(sizes)])[0],
    scenarios('difficult', [pick(difficult)])[0],
    outfit(pick(outfits)),
    comparison(pick(differences)),
  ])
}
export function round({
  mode,
  cards = garments,
  lesson,
  client,
  priority = [],
}) {
  if (lesson != null) {
    const step = lessons[lesson]
    if (step.mode) return round({ mode: step.mode }).slice(0, 8)
    const groups = step.sections.map((id) => shuffle(catalog(id)))
    return Array.from({ length: 8 }, (_, i) =>
      visual(face[i % 3], groups[i % groups.length].pop()),
    )
  }
  if (face.includes(mode))
    return shuffle(cards)
      .slice(0, 10)
      .map((g) => visual(mode, g))
  switch (mode) {
    case 'conversation': {
      const clientCase = conversations[client] ?? pick(conversations)
      return scenarios(mode, clientCase.steps, clientCase.name)
    }
    case 'sizes':
      return scenarios(mode, shuffle(sizes))
    case 'difficult':
      return scenarios(mode, shuffle(difficult))
    case 'patterns':
      return patterns()
    case 'differences':
      return shuffle(differences).map(comparison)
    case 'outfit':
      return shuffle(outfits).map(outfit)
    case 'exam':
      return mixed([])
    case 'shift':
      return mixed(priority)
    default:
      throw Error('Modo de estudio desconocido.')
  }
}
export function recordAnswer(state, question, option, mode, lessonResult) {
  if (!question.options.includes(option)) throw Error('Opción inválida.')
  if (question.target) recordGuide(state, question.target.id, option.card.id)
  const { scores, best } = state.guideStudy
  for (const key of new Set([mode, question.kind])) {
    if (!key) continue
    const score = (scores[key] ??= { correct: 0, total: 0 })
    score.total++
    if (option.correct) score.correct++
  }
  if (lessonResult) {
    const { index, percent } = lessonResult
    best[index] = Math.max(best[index] || 0, percent)
  }
}
