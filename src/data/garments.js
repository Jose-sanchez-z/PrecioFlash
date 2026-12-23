// Guía de prendas para el almacén (Colombia). Identificadores estables para los respaldos.
import { extraGarments, extraSections } from './extras.js'
import { moreGarments, moreSections } from './guideContent.js'
export const sections = {
  neck: {
    audience: 'Mujer',
    name: 'Escotes y cuellos',
    intro: 'El escote es la abertura de arriba: es lo que más preguntan.',
  },
  jeans: {
    audience: 'Todos',
    name: 'Jeans',
    intro: 'La diferencia está en la forma de la pierna.',
  },
  ...moreSections,
  ...extraSections,
}
const necklines = [
  [
    'redondo',
    'Redondo',
    'El clásico de camiseta, curva junto al cuello.',
    '¿Tiene camisetas cuello redondo?',
  ],
  ['v', 'En V', 'Termina en punta, como la letra V.', 'Una blusa en V.'],
  [
    'profundo',
    'V profundo',
    'Una V que baja mucho, hacia el abdomen.',
    'Algo bien escotado.',
  ],
  [
    'cuadrado',
    'Cuadrado',
    'Corte recto abajo y a los lados.',
    'Una blusa de escote cuadrado.',
  ],
  [
    'corazon',
    'Corazón',
    'Dos curvas sobre el busto, como un corazón.',
    'Una con escote corazón.',
  ],
  [
    'bandeja',
    'Bandeja o barco',
    'Ancho, de hombro a hombro, poco profundo.',
    'Cuello bandeja.',
  ],
  [
    'strapless',
    'Strapless',
    'Sin tiras ni mangas. También "sin hombros".',
    'Un top sin tiritas.',
  ],
  [
    'halter',
    'Halter',
    'Se sostiene del cuello; hombros descubiertos.',
    'Una blusa que se amarre al cuello.',
  ],
  [
    'campesina',
    'Hombros caídos (campesina)',
    'La prenda va por debajo de los hombros. En inglés: off shoulder.',
    'Una blusa campesina.',
  ],
  [
    'asimetrico',
    'Un solo hombro',
    'Asimétrico: cubre un hombro y el otro no.',
    'La de un solo hombro.',
  ],
  [
    'alto',
    'Cuello alto',
    'Sube un poco por el cuello, sin doblez.',
    'Una cuello alto.',
  ],
  [
    'tortuga',
    'Cuello tortuga',
    'Sube bastante y se dobla. También "cuello tortuga o perkins".',
    'Un buzo cuello tortuga.',
  ],
  [
    'drapeado',
    'Drapeado (desbocado)',
    'Tela suelta que cae en pliegues.',
    'Una con el cuello caidito.',
  ],
  [
    'gota',
    'Gota u ojal',
    'Cuello cerrado con una abertura pequeña.',
    'La que tiene un huequito adelante.',
  ],
  [
    'cruzado',
    'Cruzado',
    'Un lado de la tela monta sobre el otro, formando una V.',
    'Una blusa cruzada.',
  ],
  [
    'tiritas',
    'Tiritas',
    'Tiras muy delgadas. A las tiras les dicen "cargaderas".',
    'Una blusita de tiras.',
  ],
]
const jeans = [
  [
    'skinny',
    'Skinny (entubado)',
    'Pegado de la cadera al tobillo.',
    'Un jean bien pegado, tubito.',
  ],
  [
    'recto',
    'Recto (straight)',
    'Mismo ancho de la rodilla hacia abajo.',
    'Un jean bota recta.',
  ],
  [
    'mom',
    'Mom',
    'Holgado en cadera y angosto abajo, tiro alto.',
    'Un jean mom.',
  ],
  [
    'wide',
    'Wide leg (bota ancha)',
    'Pierna ancha desde la cadera o el muslo.',
    'Un jean bota ancha.',
  ],
  [
    'flare',
    'Flare o bota campana',
    'Ajustado hasta la rodilla y abre abajo.',
    'Uno bota campana.',
  ],
]
const mens = [
  ['skinny', 'Jean skinny', 'Pegado.', 'Un jean entubado.'],
  ['slim', 'Jean slim', 'Ajustado sin apretar.', 'Un jean semientubado.'],
  [
    'recto',
    'Jean clásico o recto',
    'Más holgado y derecho.',
    'Un jean bota recta.',
  ],
]
function cards(rows, section, page) {
  return rows.map(([image, name, description, phrase], i) => {
    const top = section === 'neck',
      man = page === 20
    return {
      id: (man ? 'h-' : 'm-') + image,
      image,
      name,
      description,
      phrase,
      section,
      page: top && i >= 9 ? 3 : page,
      audience: man ? 'Hombre' : 'Mujer',
      presentation: top ? 'Blusa, top o vestido, por unidad' : 'Por unidad',
      sizes: top ? 'S, M, L, XL o 6 a 14' : man ? '28 a 38' : '4 a 16',
    }
  })
}
export const garments = [
  ...cards(necklines, 'neck', 2),
  ...cards(jeans, 'jeans', 7),
  ...cards(mens, 'jeans', 20),
  ...moreGarments,
  ...extraGarments,
]
export const byId = new Map(garments.map((g) => [g.id, g]))
