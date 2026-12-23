import { garments, sections } from '../data/garments.js'
import { references } from '../data/guideContent.js'
import { normalize } from './products.js'

// Los alias se aplican a cada ficha, sin modificar la frase original de la guía.
const aliases = {
  'm-bandeja': 'cuello barco bote',
  'm-campesina': 'hombros descubiertos escote bardot',
  'm-tiritas': 'tirantes',
  'm-gota': 'lagrima',
  'm-skinny': 'tubo entubado pitillo',
  'h-skinny': 'tubo tubito pitillo',
  'm-recto': 'bota recta clasico',
  'h-recto': 'straight',
  'm-wide': 'pierna ancha',
  'm-flare': 'acampanado',
  'pdf-04-01': 'esqueleto',
  'pdf-04-05': 'abombada abombado',
  'pdf-05-05': 'sisa tank',
  'pdf-05-06': 'crop top corta',
  'pdf-05-08': 'corset',
  'pdf-05-09': 'sudadera',
  'pdf-06-01': 'capucha sudadera',
  'pdf-06-03': 'saquito abierto',
  'pdf-06-04': 'saco formal',
  'pdf-06-05': 'chompa cazadora',
  'pdf-07-09': 'lycra licras legging',
  'pdf-08-01': 'licra ciclista',
  'pdf-09-06': 'acampanada',
  'pdf-09-09': 'prenses pliegues',
  'pdf-10-01': 'skort',
  'pdf-11-07': 'mono jumpsuit',
  'pdf-11-09': 'jardinera',
  'pdf-12-03': 'realce pushup',
  'pdf-12-04': 'sin tiras sin tirantes',
  'pdf-12-05': 'top deportivo',
  'pdf-13-05': 'hilo dental',
  'pdf-14-02': 'camison',
  'pdf-14-03': 'bata levantadora',
  'pdf-14-04': 'invisibles baletas',
  'pdf-14-05': 'pantimedias',
  'pdf-14-06': 'traje de baño bañador',
  'pdf-16-01': 'bailarinas',
  'pdf-16-05': 'zapatillas deportivas',
  'pdf-16-09': 'argollas aros',
  'pdf-17-01': 'aretes topitos',
  'pdf-17-03': 'coleta caucho',
  'pdf-18-03': 'sisa tank top',
  'pdf-19-02': 'sudadera capucha',
  'pdf-19-04': 'rompevientos cazadora',
  'pdf-20-04': 'chinos',
  'pdf-21-01': 'calzoncillos pantaloncillos interiores',
  'pdf-21-02': 'calzoncillos interiores',
  'pdf-21-03': 'calzoncillos pantaloncillos',
  'pdf-22-01': 'zapatillas deportivas',
  'pdf-22-05': 'cachucha',
  'pdf-23-01': 'basica sin estampado',
  'pdf-23-08': 'gingham cuadritos',
  'pdf-23-09': 'floral flores',
  'pdf-24-01': 'puntos pepitas',
  'pdf-24-02': 'tigrillo manchas',
  'pdf-24-05': 'tie dye desteñido',
  'pdf-24-09': 'rasgado roto rotico',
}

const ignore = new Set(
  'un una unos unas la las los el de del para que con en me mi quiero tiene busco'.split(
    ' ',
  ),
)
const variants = new Map(
  Object.entries({
    quedo: 'queda',
    quedan: 'queda',
    apretada: 'apretado',
    ajustada: 'ajustado',
    forrada: 'forrado',
    ancha: 'ancho',
    sobrada: 'sobrado',
    cambiarlo: 'cambio',
    cambiarla: 'cambio',
    cambiar: 'cambio',
    cambios: 'cambio',
    devolucion: 'cambio',
    garantias: 'garantia',
    dama: 'mujer',
    caballero: 'hombre',
    brasiere: 'brasier',
    sosten: 'brasier',
    sujetador: 'brasier',
    pantalones: 'pantalon',
    jeans: 'jean',
    pantis: 'panties',
    blusita: 'blusa',
    camisetas: 'camiseta',
    mangas: 'manga',
    camisas: 'camisa',
    medias: 'media',
    tiritas: 'tira',
    tiras: 'tira',
    buzos: 'buzo',
    gorros: 'gorro',
    estampados: 'estampado',
    colores: 'color',
    vestidos: 'vestido',
  }),
)
function tokens(s) {
  return normalize(s)
    .split(' ')
    .filter(Boolean)
    .map((w) => variants.get(w) || w)
}
function index(item, group, extra = '') {
  const title = normalize(item.name)
  const terms = tokens(
    [
      title,
      extra,
      item.aliases,
      item.tip,
      item.description,
      item.phrase,
      item.sizes,
      item.presentation,
      item.audience,
      group,
    ].join(' '),
  )
  return { item, title, terms }
}
const catalogIndex = garments.map((g) =>
  index(g, sections[g.section].name, aliases[g.id]),
)
const referenceAliases = {
  'Me queda apretado / forrado': 'aprieta ajustado estrecho',
  'No sabe la talla': 'no se mi talla desconozco medida',
  'Cambio por gusto, talla o color': 'quiero cambiarlo devolucion tienda',
  Garantía: 'defecto reclamo',
  'Lavado (etiqueta)': 'simbolos lavar planchar',
  Saludo: 'bienvenida recibir cliente',
  Probador: 'vestier',
  'Realce o push up': 'pushup',
  'Basta o dobladillo': 'ruedo',
  Chompa: 'rompevientos',
  Candongas: 'argollas',
  Buzo: 'saco',
  Curuba: 'naranja claro',
}
const topics = Object.entries(references).map(([key, topic]) => ({
  key,
  topic,
  entries: (topic.rows || topic.colors).map((row) =>
    index(row, topic.name, referenceAliases[row.name]),
  ),
}))
function match(term, words) {
  if (term.length === 1) return words.includes(term)
  if (words.some((w) => w.startsWith(term))) return true
  if (term.length > 3 && term.endsWith('s'))
    return (
      words.includes(term.slice(0, -1)) || words.includes(term.slice(0, -2))
    )
  return false
}
export function searchGuide(text, notes = {}) {
  const raw = normalize(text)
  const parts = tokens(raw)
  const keywords = parts.filter((t) => !ignore.has(t))
  const query = keywords.length ? keywords : parts
  function find(entries) {
    if (!query.length) return []
    return entries
      .flatMap(({ item, title, terms }) => {
        const extra =
          notes[item.id]?.flatMap((n) => tokens(Object.values(n).join(' '))) ||
          []
        if (!query.every((t) => match(t, terms) || match(t, extra))) return []
        const score =
          title === raw
            ? 100
            : title.startsWith(raw)
              ? 80
              : query.filter((t) => match(t, tokens(title))).length
        return [{ item, score }]
      })
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item)
  }
  const cards = find(catalogIndex)
  const groups = topics.flatMap(({ key, topic, entries }) => {
    const items = find(entries)
    return items.length
      ? [{ key, ...topic, [topic.rows ? 'rows' : 'colors']: items }]
      : []
  })
  return {
    cards,
    groups,
    count:
      cards.length +
      groups.reduce((sum, t) => sum + (t.rows || t.colors).length, 0),
  }
}
