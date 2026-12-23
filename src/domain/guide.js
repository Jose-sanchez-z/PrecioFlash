import { garments, byId } from '../data/garments.js'
import { shuffle } from './quiz.js'

export function catalog(section) {
  return garments.filter((g) => g.section === section)
}
// El mismo corte puede aparecer en mujer y hombre. Nunca repetir su imagen.
export function optionsFor(card, rng = Math.random) {
  const candidates = new Map()
  for (const item of catalog(card.section)) {
    if (item.image === card.image || candidates.has(item.image)) continue
    // Una petición genérica de cuello en V admite también una V profunda o cruzada.
    if (
      card.image === 'strapless' &&
      ['campesina', 'bandeja'].includes(item.image)
    )
      continue
    if (card.image === 'v' && ['profundo', 'cruzado'].includes(item.image))
      continue
    candidates.set(item.image, item)
  }
  return shuffle(
    [card, ...shuffle([...candidates.values()], rng).slice(0, 3)],
    rng,
  )
}
export function recordGuide(s, id, choice, at = Date.now()) {
  const target = byId.get(id),
    picked = byId.get(choice)
  if (!target || !picked || target.section !== picked.section)
    throw Error('Opción de guía inválida.')
  s.guideAttempts.push({ id, choice, at })
  s.guideAttempts = s.guideAttempts.slice(-3000)
}
export function results(attempts) {
  const last = new Map()
  for (const { id, choice } of attempts) last.set(id, id === choice)
  return last
}
