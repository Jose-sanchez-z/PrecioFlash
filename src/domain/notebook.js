import { garments, sections } from '../data/garments.js'
import { results } from './guide.js'
import { normalize, uid } from './products.js'

export function toggle(ids, id) {
  const index = ids.indexOf(id)
  if (index === -1) ids.push(id)
  else ids.splice(index, 1)
}
export function linkProduct(study, cardId, pid) {
  const ids = (study.links[cardId] ??= [])
  toggle(ids, pid)
  if (!ids.length) delete study.links[cardId]
}
export function saveWord(study, word) {
  const phrase = word.phrase.trim(),
    meaning = (word.meaning || '').trim()
  if (!phrase) throw Error('Escribe la frase del cliente.')
  if (!word.id) study.words.unshift({ id: uid(), phrase, meaning })
  else {
    const entry = study.words.find((w) => w.id === word.id)
    if (!entry) throw Error('Esta palabra ya no existe.')
    Object.assign(entry, { phrase, meaning })
  }
}
export function findWords(words, query) {
  const parts = normalize(query).split(' ')
  return words.filter((w) =>
    parts.every((p) => normalize(w.phrase + ' ' + w.meaning).includes(p)),
  )
}
export function studyLists(s) {
  const last = results(s.guideAttempts),
    { favorites, difficult } = s.guideStudy
  return {
    favorites: garments.filter((g) => favorites.includes(g.id)),
    difficult: garments.filter(
      (g) => difficult.includes(g.id) || last.get(g.id) === false,
    ),
    progress: Object.entries(sections).map(([id, sec]) => {
      const cards = garments.filter((g) => g.section === id)
      return {
        id,
        ...sec,
        total: cards.length,
        seen: cards.filter((g) => last.has(g.id)).length,
        correct: cards.filter((g) => last.get(g.id)).length,
      }
    }),
  }
}
