<script setup>
import { sources, extraGarments } from '../../data/extras'
import { contents } from '../../data/guideContent'
import { garments } from '../../data/garments'
import { picture } from './images'
const drawings = [...new Map(garments.map((g) => [g.image, g])).values()]
</script>
<template>
  <div class="stack">
    <h3>Guía de prendas para el almacén</h3>
    <p>Mujer y hombre: cómo lo piden, cómo se vende y tallas | Colombia</p>
    <p>
      Fuente del contenido y las muestras de color: PDF de 32 páginas aportado
      para PrecioFlash. Las frases, presentaciones y tallas son orientativas:
      cambian según la región, la marca y el almacén. Confirme con la tabla de
      cada marca y el probador.
    </p>
    <details>
      <summary>Contenido del PDF</summary>
      <table>
        <thead>
          <tr>
            <th>Página</th>
            <th>Sección</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[page, name] in contents" :key="page">
            <td>{{ page }}</td>
            <td>{{ name }}</td>
          </tr>
        </tbody>
      </table>
    </details>
    <h3>Extra · {{ extraGarments.length }} fichas</h3>
    <p>
      Las fichas extra amplían el PDF. Cada una incluye la referencia de la
      categoría o el atributo consultado. Las propuestas de venta y los
      conjuntos para ocasiones son ejemplos de PrecioFlash.
    </p>
    <small>{{ sources.shop }}</small>
    <small>WN · {{ sources.wn }}</small>
    <h3>Ejercicios y pronunciación</h3>
    <p>
      Los casos de venta y las combinaciones son ejemplos de práctica de
      PrecioFlash. Los audios son de voz sintética en español latinoamericano
      (eSpeak NG), guardados en el dispositivo. La pronunciación de los
      préstamos de otros idiomas es aproximada.
    </p>
    <h3>Créditos de ilustraciones</h3>
    <p>
      Los escotes, jeans y dibujos extra son ilustraciones originales de
      PrecioFlash. Skinny y recto comparten silueta entre mujer y hombre. Las
      otras 135 ilustraciones proceden del PDF aportado. Se guardaron como SVG y
      WebP locales. No se incluyen fotografías externas.
    </p>
    <div class="credit-grid">
      <div v-for="g in drawings" :key="g.image">
        <img :src="picture(g)" alt="" loading="lazy" /><b>{{ g.name }}</b
        ><small>{{
          g.extra
            ? 'Extra · PrecioFlash'
            : g.image.startsWith('pdf-')
              ? 'PDF · pág. ' + g.page
              : 'PrecioFlash'
        }}</small>
      </div>
    </div>
  </div>
</template>
