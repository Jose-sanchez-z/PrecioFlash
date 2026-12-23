export const modes = {
  identify: 'Imagen a nombre',
  picture: 'Nombre a imagen',
  definition: 'Definición a imagen',
  conversation: 'Cliente completo',
  difficult: 'Situaciones difíciles',
  sizes: 'Tallas',
  patterns: 'Colores y diseños',
  differences: 'Encuentra las diferencias',
  outfit: 'Armar la pinta',
  exam: 'Examen de mezcla',
  shift: 'Antes del turno',
}

export const lessons = [
  {
    name: 'Recibe al cliente',
    hint: 'Escucha y aclara la necesidad antes de ofrecer.',
    mode: 'difficult',
  },
  {
    name: 'Orienta sin adivinar',
    hint: 'Usa la referencia de la marca y ofrece el probador.',
    mode: 'sizes',
  },
  {
    name: 'Escotes y mangas',
    hint: 'Fíjate en la abertura del cuello y la forma de la manga.',
    sections: ['neck', 'mangas'],
  },
  {
    name: 'Cortes y tiro',
    hint: 'Compara la cintura, la rodilla y la bota.',
    sections: ['jeans', 'pantalones', 'tiro', 'pantalonesH'],
  },
  {
    name: 'Color y estampado',
    hint: 'Distingue tonos, rayas, cuadros y motivos.',
    mode: 'patterns',
  },
  {
    name: 'Prendas para cada ocasión',
    hint: 'Reconoce blusas, vestidos, camisas y abrigos.',
    sections: ['blusas', 'vestidos', 'camisasH', 'abrigoH'],
  },
  {
    name: 'Interior, descanso y playa',
    hint: 'Aprende las diferencias de cobertura y uso.',
    sections: ['brasieres', 'panties', 'pijamas', 'interiorH'],
  },
  {
    name: 'Calzado y accesorios',
    hint: 'Identifica complementos para cada pinta.',
    sections: ['calzado', 'calzadoH'],
  },
  {
    name: 'Una venta completa',
    hint: 'Acompaña al cliente desde el saludo hasta el complemento.',
    mode: 'conversation',
  },
  {
    name: 'Extra · Deporte y primera infancia',
    hint: 'Reconoce ropa para entrenar y prendas de niños y bebé.',
    sections: ['sport', 'kids'],
  },
  {
    name: 'Extra · Detalles y complementos',
    hint: 'Compara tipos de tacón, calzado y accesorios.',
    sections: ['footwear', 'accessories'],
  },
  {
    name: 'Extra · Vestirse para la ocasión',
    hint: 'Elige según la ceremonia, el lugar y el clima.',
    sections: ['formal', 'season'],
  },
]
export const emptyStudy = () => ({
  favorites: [],
  difficult: [],
  links: {},
  words: [],
  scores: {},
  best: {},
})
