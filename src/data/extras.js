// Los códigos aa y lb y los nombres de atributos remiten a la taxonomía
// de Shopify. Las referencias WN son entradas de Princeton WordNet 3.0.
export const sources = {
  shop: 'Shopify · Product Taxonomy 2026-08, categorías y atributos en español',
  wn: 'Princeton University · WordNet 3.0, sustantivos en inglés',
}

export const extraSections = {
  sport: {
    name: 'Ropa deportiva',
    intro:
      'Pregunta qué actividad hará y cuánto ajuste prefiere. Revisa la etiqueta antes de prometer una característica técnica.',
  },
  kids: {
    name: 'Niños y bebé',
    intro:
      'Para bebés, empieza por recién nacido, 0 a 3, 3 a 6 o 6 a 12 meses. Para niños consulta la estatura y la tabla de la marca. La edad por sí sola no asegura el ajuste.',
  },
  footwear: {
    name: 'Calzado y tipos de tacón',
    intro:
      'Mira la sujeción, la suela y el apoyo del talón. Confirma la talla en ambos pies y pregunta si quiere caminar un poco.',
  },
  accessories: {
    name: 'Accesorios',
    intro:
      'Pregunta para qué lo necesita, qué medida usa y qué color le gustaría combinar.',
  },
  formal: {
    name: 'Ropa formal',
    intro:
      'Confirma el código de vestuario y si busca piezas sueltas o un conjunto. En esta práctica distinguimos el traje con pantalón del sastre con falda.',
  },
  season: {
    name: 'Temporada y ocasiones',
    intro:
      'Son ejemplos de pintas. Pregunta por el lugar, el clima y las preferencias. En una ceremonia, confirma primero las indicaciones de la institución.',
  },
}
for (const group of Object.values(extraSections)) group.audience = 'Extra'

const rows = []
const unit = 'Por unidad',
  pair = 'Por par',
  adult = 'S, M, L o XL según la marca',
  shoe = 'Confirma el largo del pie con la tabla de la marca',
  baby = 'Recién nacido, 0 a 3, 3 a 6 o 6 a 12 meses según la marca'
function group(section, presentation = unit, sizes = adult) {
  return (
    slug,
    name,
    description,
    phrase,
    tip,
    source,
    aliases = '',
    size = sizes,
    sale = presentation,
  ) => {
    const id = 'extra-' + slug
    rows.push({
      id,
      section,
      image: id,
      audience: 'Extra',
      extra: true,
      name,
      description,
      phrase,
      tip,
      source,
      aliases,
      sizes: size,
      presentation: sale,
    })
  }
}

const sport = group('sport')
sport(
  'licra',
  'Licra deportiva',
  'Pantalón elástico y ceñido para entrenar. En el dibujo llega al tobillo.',
  '¿Tiene licras largas para el gimnasio?',
  'Confirma si quiere cintura alta y si prefiere una tela con compresión.',
  'aa-1-1-1-2 · Mallas y leggings, ajuste al contorno y elasticidad',
  'lycra leggins leggings mallas gimnasio',
)
sport(
  'top',
  'Top deportivo',
  'Prenda corta de sujeción para el busto, con tirantes y banda inferior.',
  'Busco un top para entrenar, con soporte.',
  'Pregunta por el nivel de sujeción que prefiere y revisa la ficha de la marca.',
  'aa-1-1-6 · Sujetadores deportivos',
  'brasier deportivo sujetador gym',
  'Tallas por letras o por contorno y copa, según el modelo',
)
sport(
  'dry',
  'Camiseta dry fit',
  'Camiseta de entrenamiento que se pide por el manejo de la humedad. El dibujo muestra una de manga corta.',
  '¿Tiene una camiseta de secado rápido para correr?',
  'La apariencia no confirma el secado rápido. Comprueba la etiqueta y distingue la marca de una descripción genérica.',
  'aa-1-1-2-2 · Absorción de humedad y secado rápido',
  'dryfit dri fit drifit transpirable camiseta tecnica running',
)
sport(
  'sudadera',
  'Sudadera',
  'Aquí se muestra el pantalón deportivo amplio, con cintura elástica y puños.',
  'Quiero un pantalón de sudadera con resorte abajo.',
  'En Colombia también pueden pedir el conjunto completo. Confirma si desea solo el pantalón.',
  'aa-1-1-1-6 · WN sweatpants, sweat_suit',
  'jogger chandal deportivo',
)
sport(
  'viento',
  'Rompevientos',
  'Chaqueta exterior que ayuda a cortar el viento. El modelo ilustrado lleva capota y cierre.',
  '¿Una chaqueta para el viento, con capota?',
  'Cortaviento e impermeable son características distintas. Si espera lluvia, comprueba la etiqueta.',
  'aa-1-1-8-2 · Ropa de abrigo, protección contra el viento',
  'cortavientos rompeviento cortaviento chaqueta ligera',
)
sport(
  'pantaloneta',
  'Pantaloneta deportiva',
  'Pantalón corto de entrenamiento, holgado y con cintura ajustable.',
  'Necesito un short suelto para jugar fútbol.',
  'Pregunta si busca bolsillos, forro interior o cordón.',
  'aa-1-1-1-3 · WN shorts',
  'short pantalon corto futbol',
)

const kids = group('kids', unit, baby)
kids(
  'mameluco',
  'Mameluco',
  'Enterizo infantil que une el torso con las dos piernas. Puede venir con pies o sin ellos.',
  '¿Tiene un enterizo de bebé con piecitos?',
  'Confirma el largo y dónde se abre para cambiar el pañal.',
  'Ropa para bebé, mono y con pie · WN romper_suit',
  'pelele pijama enterizo bebe tallas estatura',
)
kids(
  'body',
  'Body de bebé',
  'Cubre el torso y se abrocha entre las piernas. El modelo básico deja las piernas libres.',
  'Busco un body con broches abajo, sin piernitas.',
  'Pregunta si lo quiere de manga corta o larga. Revisa que cierre sin tirar sobre el pañal.',
  'aa-1-25-9-2 · Bodis y broches fáciles de usar',
  'bodi bodies pañalero',
)
kids(
  'conjunto',
  'Conjunto infantil',
  'Dos o más prendas coordinadas. En este ejemplo la camiseta y el pantalón son piezas separadas.',
  '¿Una muda de camiseta y pantalón para niño?',
  'Verifica qué incluye y si puede escoger tallas diferentes arriba y abajo.',
  'aa-1-25-5 · Conjuntos de ropa para bebés y niños',
  'muda juego dos piezas niña',
  'Por ejemplo 2, 4 o 6 según la estatura y la tabla infantil',
  'Conjunto de dos piezas',
)
kids(
  'jardinera',
  'Jardinera infantil',
  'Prenda con pechera y tirantes sobre los hombros. La ilustración muestra la versión con pantalón.',
  '¿Tiene un overol con tirantes para niña?',
  'Confirma si quiere falda o pantalón y si necesita tirantes graduables.',
  'WN overall · Pantalón con pechera y tirantes',
  'overol peto jardinero niño',
  'Por ejemplo 2, 4 o 6 según estatura y marca',
)
kids(
  'medias',
  'Medias antideslizantes',
  'Calcetines con puntos o tiras de agarre en la planta.',
  'Busco medias de niño con punticos de goma por debajo.',
  'Muestra la planta y comprueba el ajuste del talón. Evita prometer que eliminan el riesgo de caídas.',
  'aa-1-25-7 · Tipo de agarre del calcetín',
  'calcetines antirresbalantes bebe',
  'Largo del pie o rango de calzado de la marca',
  pair,
)

const feet = group('footwear', pair, shoe)
feet(
  'sandalia',
  'Sandalias',
  'Calzado abierto con tiras. Este modelo sujeta también el tobillo con una hebilla.',
  'Sandalias planas que amarren al tobillo, por favor.',
  'Comprueba que las tiras sujeten sin apretar.',
  'aa-8-6 · Correa al tobillo · WN sandal',
  'sandalia romana',
)
feet(
  'chancla',
  'Chanclas',
  'Sandalias de talón libre. Esta versión tiene una tira en Y que pasa entre los dedos.',
  '¿Tiene chanclas de dedo para la piscina?',
  'Confirma si prefiere separador de dedos o una banda ancha sobre el empeine.',
  'Estilo de sandalia · WN flip-flop',
  'chancletas cholas chancla de playa',
)
feet(
  'zueco',
  'Zuecos tipo Crocs',
  'Zueco de puntera cubierta. El ejemplo tiene orificios arriba y una tira detrás del talón.',
  '¿Tiene zapatos tipo crocs con huequitos?',
  'Crocs es una marca. Si busca el original, revisa la marca del producto antes de ofrecerlo.',
  'Estilo de sandalia · Zuecos',
  'crocs suecos zueco perforado',
)
feet(
  'mocasin',
  'Mocasines',
  'Zapatos bajos de meter el pie, sin cordones, con una pieza que cruza el empeine en este modelo.',
  '¿Un mocasín cerrado y sin amarrar?',
  'Comprueba que el talón no se salga al caminar.',
  'Estilo de zapato plano · WN Loafer',
  'mocasin loafers zapatos sin cordones',
)
feet(
  'alpargata',
  'Alpargatas',
  'Calzado con parte superior de tela y, en el modelo clásico, suela de fibra trenzada.',
  'Busco unas alpargatas con suela de cabuya.',
  'Confirma el material de la suela. Puede tener también una base de goma.',
  'Estilo de zapato plano · WN espadrille',
  'espadrilles esparto fique',
)
feet(
  'aguja',
  'Tacón de aguja',
  'Tacón alto y muy delgado que termina en un apoyo pequeño.',
  'Quiero unos tacones altos y finitos.',
  'Pregunta qué altura usa habitualmente y ofrece probarlos.',
  'Forma del tacón · WN stiletto_heel',
  'stiletto tacon fino puntilla',
)
feet(
  'bloque',
  'Tacón de bloque',
  'Tacón separado de la parte delantera, ancho y de base amplia.',
  '¿Tiene tacones gruesos y cuadrados?',
  'Separa forma de altura. Un tacón ancho puede ser bajo, medio o alto.',
  'Forma del tacón · Bloque y grueso',
  'tacon cuadrado ancho',
)
feet(
  'cuna',
  'Tacón de cuña',
  'La suela continúa hasta el talón y gana altura hacia atrás, sin hueco bajo el arco.',
  '¿Unos zapatos de tacón corrido?',
  'Muestra el perfil. En una plataforma también se eleva la parte de adelante.',
  'Tipo de zapato de tacón · WN wedge_heel',
  'tacon corrido plataforma corrida',
)

const acc = group('accessories', unit, 'Según la medida y el modelo')
acc(
  'gafas',
  'Gafas de sol',
  'Dos lentes oscuros unidos por un puente, con patillas que descansan sobre las orejas.',
  '¿Tiene gafas oscuras para el sol?',
  'El color del lente por sí solo no acredita protección UV. Revisa la información del fabricante.',
  'aa-2-27 · WN sunglasses',
  'lentes de sol anteojos',
  'Ancho del marco y ajuste del puente',
)
acc(
  'sombrero',
  'Sombrero',
  'Cubre la cabeza con una copa y un ala que la rodea.',
  'Quiero un sombrero de ala ancha.',
  'Pregunta por el contorno de cabeza y muestra el ancho del ala.',
  'aa-2-17 · WN hat',
  'pava',
  'Contorno de cabeza en cm o letras',
)
acc(
  'bufanda',
  'Bufanda',
  'Tira larga de tejido para envolver el cuello.',
  '¿Tiene una bufanda tejida para el frío?',
  'Muestra el largo y pregunta si prefiere tejido fino o grueso.',
  'aa-2-26 · WN scarf',
  'chal de cuello',
  'Largo y ancho en cm',
)
acc(
  'guantes',
  'Guantes',
  'Cubren las manos y, en esta versión, cada dedo por separado.',
  'Necesito un par de guantes con dedos.',
  'Comprueba si puede abrir y cerrar las manos cómodamente.',
  'aa-2-13 · WN glove',
  'guante invierno',
  'S, M o L según contorno de mano',
  pair,
)
acc(
  'collar',
  'Collar',
  'Adorno que rodea el cuello. Puede llevar un dije al centro.',
  'Busco una cadena con un dije para el cuello.',
  'Pregunta a qué altura quiere que caiga el dije.',
  'aa-6-8 · WN necklace, pendant',
  'cadena gargantilla',
  'Largo en cm',
)
acc(
  'pulsera',
  'Pulsera',
  'Adorno que se lleva alrededor de la muñeca.',
  '¿Una manilla de cuentas para la muñeca?',
  'Confirma el contorno y si el cierre se puede ajustar.',
  'aa-6-3 · WN bracelet',
  'manilla brazalete',
  'Contorno de muñeca en cm',
)
acc(
  'anillo',
  'Anillo',
  'Aro que se usa en un dedo de la mano.',
  'Quiero una sortija con una piedra pequeña.',
  'Pregunta para qué dedo es y compara con el medidor de la tienda.',
  'aa-6-9 · WN ring',
  'sortija argolla de dedo',
  'Número del anillero o diámetro interior en mm',
)
acc(
  'morral',
  'Morral',
  'Bolso que se lleva en la espalda con dos correas sobre los hombros.',
  '¿Una mochila con dos tiras para la universidad?',
  'Pregunta qué va a llevar y comprueba las dimensiones del compartimento.',
  'lb-1 · WN backpack',
  'mochila maleta de espalda',
  'Dimensiones en cm o capacidad en litros',
)

const formal = group('formal')
formal(
  'traje',
  'Traje de pantalón',
  'Conjunto formal de saco y pantalón coordinados en tela y color.',
  '¿Un traje de saco y pantalón para una boda?',
  'Confirma si necesita también camisa o chaleco y revisa el largo de manga y bota.',
  'aa-1-19-1 · WN suit',
  'vestido de paño terno',
  'Tallas de saco y pantalón según fabricante',
  'Conjunto de dos piezas',
)
formal(
  'sastre',
  'Sastre con falda',
  'Conjunto de chaqueta de vestir y falda a juego. También se pide sastre con pantalón.',
  'Busco un sastre de falda para una entrevista.',
  'Pregunta si prefiere falda recta o con vuelo y si las piezas se venden juntas.',
  'aa-1-19-2 · WN suit',
  'traje sastre conjunto formal',
  'Confirma las medidas de chaqueta y falda',
  'Conjunto de dos piezas',
)
formal(
  'chaleco',
  'Chaleco de vestir',
  'Pieza de sastrería sin mangas, abotonada al frente, para llevar sobre la camisa.',
  '¿Un chaleco de botones para poner debajo del saco?',
  'Si busca un traje de tres piezas, comprueba que coincidan tono y tejido.',
  'WN waistcoat',
  'chaleco formal de traje',
)
formal(
  'corbatin',
  'Corbatín',
  'Accesorio de cuello en forma de lazo, con dos alas y un nudo central.',
  '¿Tiene una corbata de moño?',
  'Pregunta si lo quiere para anudar o ya armado y ajustable.',
  'aa-2-23-1 · WN bow_tie',
  'pajarita moño de cuello',
  'Según contorno del cuello',
)
formal(
  'fiesta',
  'Vestido de fiesta',
  'Prenda para una celebración. El ejemplo es largo hasta el piso y lleva falda amplia.',
  'Quiero un vestido largo de gala para la noche.',
  'Pregunta si hay código de vestuario y revisa el largo con los zapatos que usará.',
  'Ocasión de vestir · WN evening_gown',
  'vestido largo de gala noche',
)
formal(
  'coctel',
  'Vestido de coctel',
  'Vestido para una ocasión arreglada. Aquí se muestra un modelo a la rodilla.',
  '¿Un vestido elegante a la rodilla para un coctel?',
  'Confirma el largo deseado. Fiesta y coctel pueden coincidir según la invitación.',
  'Ocasión de vestir · WN cocktail_dress',
  'vestido cocktail cóctel',
)

const season = group(
  'season',
  'Piezas por separado',
  'Confirma la talla de cada pieza',
)
season(
  'diciembre',
  'Pinta de diciembre',
  'Propuesta para una reunión navideña. Blusa roja, pantalón oscuro y un detalle dorado.',
  '¿Qué me pongo para la cena de Navidad?',
  'Pregunta si celebra en casa o en un salón. Otra opción es camisa clara y pantalón de dril.',
  'Ocasión de vestir · Festividades y fiesta',
  'pintas diciembre navidad nochebuena fin de año estreno',
)
season(
  'grados',
  'Pinta para grados',
  'Propuesta para graduación. Camisa clara y pantalón de vestir para usar bajo la toga.',
  'Me gradúo y necesito algo para debajo de la toga.',
  'Pregunta si va como graduado o invitado. Confirma el código del colegio o universidad.',
  'Ocasión de premios · Graduación. Ocasión de vestir · Formal',
  'grado graduacion ceremonia birrete',
)
season(
  'comunion',
  'Primera comunión',
  'Ejemplo de ceremonia infantil. Vestido blanco y zapatos claros para acompañarlo.',
  '¿Qué vestido blanco tiene para la primera comunión de mi hija?',
  'Confirma las indicaciones de la parroquia o colegio. Si piden pantalón, ofrece una camisa y el color indicado.',
  'Ocasión de vestir · Ceremonia. aa-1-25-3 · Vestidos infantiles',
  'comunion niña iglesia',
  'Estatura y medidas según la tabla infantil',
)
season(
  'calor',
  'Pinta para clima cálido',
  'Ejemplo para tierra caliente. Camiseta de manga corta, bermuda y sandalias.',
  'Voy para tierra caliente, ¿qué pinta fresca me muestra?',
  'Pregunta si estará al aire libre. Busca prendas ligeras y revisa la transpirabilidad indicada.',
  'Ropa deportiva y de abrigo · Diseño transpirable y liviano',
  'clima calido calor verano playa',
)
season(
  'frio',
  'Pinta para clima frío',
  'Ejemplo por capas. Suéter, chaqueta de abrigo y bufanda.',
  '¿Algo abrigado para viajar a tierra fría?',
  'Pregunta si necesita protección contra viento o lluvia. Comprueba que pueda poner la chaqueta sobre el suéter.',
  'Ropa de abrigo · Aislamiento y protección contra viento',
  'frio invierno viaje capas',
)
export const extraGarments = rows
