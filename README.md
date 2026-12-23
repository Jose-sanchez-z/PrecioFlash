# PrecioFlash

App para aprender prendas, practicar la atención al cliente y estudiar precios y mínimos en pesos colombianos en web y Android. Funciona en español y guarda la información en el dispositivo. El mazo incluido tiene ocho prendas ficticias.

## Primer uso

1. En **Hoy**, toca **+** para registrar una prenda o **Cargar ejemplos** para explorar. Borra el mazo desde **Ajustes → Borrar ejemplos**. Al hacerlo también se eliminan las modificaciones hechas a esas prendas.
2. En el registro, con **Miles** activo, escribe `45` para $45.000 o `45000` para el mismo importe. Desde tres dígitos el importe es literal. Comprueba el valor junto al campo. Distingue **Sin mínimo** (precio fijo) de **No lo sé todavía**. Para registrar varias prendas, usa **Guardar y agregar otro**.
3. En **Productos → Completar y verificar** confirma precios y mínimos después del turno. Los precios anteriores quedan en el detalle. Al cambiar un valor se reinicia el repaso de ese dato.
4. En **Practicar**, el repaso diario mezcla las preguntas vencidas con nuevas. Las facetas de precio y mínimo avanzan por separado. El mínimo de un producto de precio fijo se responde con **Precio fijo**. Las respuestas rápidas tardan menos de 3 segundos y las lentas más de 8. El botón de cerrar termina la sesión y muestra el resumen.
5. En las simulaciones escribe pesos completos. Para las ofertas de precio fijo se usa el precio como piso. Si varias promociones aplican se escoge el mayor ahorro, sin acumular. El descuento NxM se toma sobre las prendas más baratas elegibles. El redondeo se aplica después del descuento. Si un vuelto no puede armarse con múltiplos de $50, activa el redondeo en **Ajustes**.
6. En **Ajustes → Estudiar en PDF**, selecciona las categorías e imprime las hojas de práctica, respuestas o verificación. Las estadísticas de dificultad, precisión y tiempo usan hasta los últimos 3.000 intentos. El historial muestra hasta 20 cambios por prenda.

## Datos y privacidad

- No hay servidor de datos, rastreadores ni fuentes remotas. IndexedDB se administra mediante localForage. Cada cambio incrementa la revisión y conserva una revisión anterior para recuperación. Web Locks serializa las escrituras cuando está disponible. En navegadores sin esa API se usa una cola por pestaña, así que conviene editar en una sola.
- Los datos web pertenecen al origen y al perfil del navegador. La app Android usa almacenamiento independiente. Cambiar de origen, borrar los datos del navegador o desinstalar puede hacer que pierdas el acceso.
- Exporta un JSON desde **Ajustes** antes de desinstalar, cambiar de teléfono o instalar un APK firmado con otra clave. Al importar se valida el contenido y se muestra un resumen antes de reemplazar todos los datos. El respaldo y los PDF contienen información legible sin cifrar. Guárdalos en un lugar privado. No los subas al repositorio.
- Android muestra la configuración de avisos en **Ajustes → Horario laboral y recordatorios**. Marca los días de inicio del turno. Una salida anterior a la entrada corresponde al día siguiente. Las horas iguales representan 24 horas. No se programan avisos dentro del horario laboral. Android puede retrasar la entrega según los permisos y el ahorro de batería. La ayuda para Xiaomi y Redmi incluye una prueba fuera del turno.

## Desarrollo web

Usa Node 20.19 o posterior compatible con Vite 7 y npm.

```sh
npm ci
npm test
npm run dev
```

Para validar la versión distribuible ejecuta `npm run build` y `npm run preview`. Publica el contenido de `dist/` en un servidor HTTPS o utiliza localhost. Abre la app una vez con conexión y deja que termine de instalarse el service worker antes de desconectar. Vite genera `sw.js` con los recursos locales, incluidos los módulos de PDF. La versión de desarrollo no instala el service worker.

## Android

Necesitas JDK 21, Android SDK 35 y Build Tools 35.0.0 y 34.0.0. Desde la raíz, tras instalar las dependencias, ejecuta lo siguiente.

```sh
npm run build
npx cap add android  # solo si no existe android/
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
```

El hook de sincronización aplica el ícono, los permisos y la desactivación de la copia automática de Android. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. La carpeta nativa se genera localmente y se excluye de Git.

El workflow `.github/workflows/build-apk.yml` se ejecuta al enviar cambios a main o desde GitHub Actions. Descarga el artefacto **PrecioFlash-APK**. Para conservar la firma entre compilaciones, configura el secreto **DEBUG_KEYSTORE_B64** con la codificación Base64 de un mismo debug.keystore de Android. Hazlo antes de la primera instalación que quieras actualizar. Nunca confirmes la clave en Git. Sin el secreto, cada máquina nueva puede generar una clave distinta. Es una compilación de depuración para pruebas.

## Estructura

- `src/domain` contiene las reglas de precios, fechas locales, práctica, estadísticas, negociación, caja y horarios.
- `src/data` contiene el estado, el repositorio, la validación de respaldos y las migraciones.
- `src/features` contiene las pantallas Vue.
- `src/platform` contiene notificaciones, archivos, PDF y caché offline.
- `src/styles` contiene los estilos y temas con Tailwind 4 y Manrope local.
- `tests` ejecuta pruebas con node:test y fake-indexeddb.

## Guía de prendas · fase 4

En **Guía** puedes consultar las 32 páginas de la guía del almacén sin conexión. **Prendas** ofrece 197 fichas en 23 categorías. **Colores** muestra 24 tonos, **Atención** reúne 38 entradas y **Diccionario** incluye 58 términos. El buscador reconoce sinónimos y palabras sin tildes en todas las secciones e incluye los ejemplos que guardes.

En **Prendas**, elige una categoría para estudiar o practicar. Toca una imagen para leer el texto del PDF. En **Mi almacén** puedes añadir ejemplos y editar o eliminar los que guardaste. El quiz **Atiende al cliente** toma una de tus variantes al azar si hay alguna para esa ficha. En caso contrario utiliza la frase de la guía. El catálogo muestra el resultado más reciente de cada ficha entre las últimas 3.000 respuestas de guía. En el resumen puedes repetir los errores.

### Extra

En **Guía → Prendas → Extra**, el selector incluye ropa deportiva, niños y bebé, calzado y tipos de tacón, accesorios, ropa formal y temporada. También puedes buscar «extra» para ver las 38 fichas juntas. Cada una contiene un consejo, la referencia consultada y un dibujo local. En **Mi almacén** puedes añadir tus propias frases, presentaciones y tallas. Los ejemplos de vestuario y de atención son orientativos.

Las etapas 10 a 12 de **Mi ruta** se añaden a las nueve originales. La guía y los precios mantienen historiales separados.

### En el trabajo

- En **Hoy → Consulta rápida** se activa el buscador. También puedes tocar **Guía** y luego el buscador. Si necesitas volver al catálogo desde una práctica, toca **Guía** en la barra inferior.
- En **Guía → Palabra nueva**, escribe lo que dijo el cliente. Puedes dejar el significado pendiente y completarlo después desde **Diccionario** o desde los resultados de búsqueda.
- Abre una ficha para marcarla como **Favorita** o **Me cuesta**. La lista **Me cuestan** también incluye las que fallaste en tu último intento. Acertar las retira de esa lista si no tienen marca manual.
- En **Mis productos**, busca el nombre o código y toca para asociar o quitar. Puedes enlazar varios productos. Los archivados se ocultan y las asociaciones de los eliminados se retiran.
- El altavoz reproduce un MP3 local. Hay 256 audios para los nombres de las fichas, colores y diccionario, con voz sintética latinoamericana de eSpeak NG. Algunos nombres se repiten. La pronunciación de extranjerismos es aproximada. En web espera a que termine la primera instalación de la caché.

### Guía → Aprender

- **Mi ruta** organiza doce etapas para principiantes. Cada etapa conserva el mejor resultado de una ronda completa. Lograr un 80 % la marca como completada. Puedes abrirlas en cualquier orden.
- **Práctica** permite reconocer prendas en ambos sentidos o por su descripción. Selecciona una categoría, las favoritas o las que te cuestan. Cada ronda incluye hasta diez fichas.
- **Cliente completo** tiene tres casos con siete decisiones cada uno. Abre **Lo acordado hasta ahora** si necesitas recordar las preferencias. En los ejercicios de tallas usa los datos del caso y confirma siempre con la marca.
- También puedes practicar situaciones difíciles, colores y diseños o comparar cortes. **Armar la pinta** acepta cualquiera de las dos combinaciones que cumplen cada petición.
- El examen mezcla 12 preguntas. **Antes del turno** en la guía permite practicar durante cinco minutos y da prioridad inicial a las fichas que te cuestan. El repaso de precios sigue en **Practicar**.
- **Progreso** muestra los aciertos por categoría y los resultados de las prácticas. Los ejercicios de las rondas mixtas también suman a su tipo de pregunta.

### Respaldos de la guía

Los respaldos v2 incluyen `guideNotes`, `guideAttempts` y `guideStudy`. Los respaldos v2 de las fases anteriores se abren con el cuaderno, los vínculos y las estadísticas nuevas vacíos. Los intentos y repasos de precios permanecen separados. El repositorio lee v1 sin cambiar los datos originales en disco hasta la siguiente escritura. Importar un archivo v1 reemplaza todo el estado y deja la guía sin ejemplos propios ni respuestas. Exporta una copia antes de reemplazar tus datos. La versión antigua de la app no puede importar v2.

Consulta [Cobertura y créditos](GUIA.md) para ver las páginas incluidas y las ilustraciones utilizadas.
