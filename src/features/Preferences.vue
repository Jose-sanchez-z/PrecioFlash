<script setup>
import { shallowRef } from 'vue'
import {
  lastBackup as last,
  stale,
  state,
  settings,
  open,
  change,
  examples,
  isDemo,
  clearExamples,
  today,
  notify,
} from '../data/store'
import { native, deliver } from '../platform/files'
import { migrate } from '../data/migrations'

import { ChevronRight } from 'lucide-vue-next'
const draft = shallowRef()
function set(key, value) {
  return change((s) => (s.settings[key] = value))
}
async function backup() {
  try {
    await deliver(
      'PrecioFlash-' + today.value + '.json',
      new Blob([JSON.stringify(state.value)], { type: 'application/json' }),
    )
    localStorage.setItem('backup', today.value)
    last.value = today.value
  } catch {
    notify('No se pudo exportar el respaldo.')
  }
}
async function preview(e) {
  draft.value = null
  try {
    draft.value = migrate(JSON.parse(await e.target.files[0].text()))
  } catch {
    notify('Archivo inválido o versión incompatible.')
  }
  e.target.value = ''
}
async function restore() {
  if (
    await change(
      (s) => Object.assign(s, draft.value),
      'Respaldo restaurado',
      true,
    )
  ) {
    draft.value = null
    last.value = ''
    localStorage.removeItem('backup')
  }
}
</script>
<template>
  <div class="stack">
    <h1>Ajustes</h1>
    <section class="panel stack">
      <label class="between"
        >Tema oscuro<input
          type="checkbox"
          :checked="settings.theme === 'dark'"
          @change="set('theme', $event.target.checked ? 'dark' : 'light')"
      /></label>
      <label
        class="between"
        v-for="(name, k) in {
          haptics: 'Vibración',
          sound: 'Sonido',
          thousandsInput: 'Escribir en miles',
        }"
        >{{ name
        }}<input
          type="checkbox"
          :checked="settings[k]"
          @change="set(k, $event.target.checked)"
      /></label>
      <label
        >Tipo de pregunta<select
          :value="settings.questionType"
          @change="set('questionType', $event.target.value)"
        >
          <option value="auto">Progresivo</option>
          <option value="choice">Opción múltiple</option>
          <option value="type">Escribir valor</option>
        </select></label
      >
      <div class="pair">
        <label
          v-for="(name, k) in {
            newPerDay: 'Nuevas por día',
            dailyGoal: 'Meta diaria',
          }"
          >{{ name
          }}<input
            type="number"
            :min="k === 'dailyGoal' ? 1 : 0"
            :value="settings[k]"
            @change="set(k, $event.target.valueAsNumber)"
        /></label>
      </div>
    </section>
    <button
      class="linkrow"
      @click="
        open(native ? 'Horario laboral y recordatorios' : 'Horario laboral')
      "
    >
      {{ native ? 'Horario laboral y recordatorios' : 'Horario laboral'
      }}<ChevronRight />
    </button>
    <button class="linkrow" @click="open('Estudiar en PDF')">
      Estudiar en PDF<ChevronRight />
    </button>
    <label
      >Redondeo en caja<select
        :value="settings.rounding"
        @change="set('rounding', Number($event.target.value))"
      >
        <option v-for="n in [0, 100, 500, 1000]" :value="n">
          {{ n || 'Sin redondeo' }}
        </option>
      </select></label
    >
    <button class="linkrow" @click="open('Promociones')">
      Promociones<ChevronRight />
    </button>
    <button class="linkrow" @click="open('Categorías')">
      Categorías<ChevronRight />
    </button>
    <button @click="state.products.some(isDemo) ? clearExamples() : examples()">
      {{ state.products.some(isDemo) ? 'Borrar ejemplos' : 'Cargar ejemplos' }}
    </button>
    <section class="panel stack">
      <h2>Respaldo</h2>
      <p>Último respaldo: {{ last || 'ninguno' }}</p>
      <strong v-if="stale">Han pasado más de 7 días. Guarda una copia.</strong>
      <p>
        Los datos se guardan en este dispositivo. Protege el archivo que
        exportes.
      </p>
      <button class="primary" @click="backup">Exportar JSON</button>
      <label
        >Importar JSON<input
          type="file"
          accept=".json,application/json"
          @change="preview"
      /></label>
      <template v-if="draft"
        ><p>
          {{ draft.products.length }} productos ·
          {{ draft.attempts.length }} intentos ·
          {{ draft.guideAttempts.length }} respuestas de guía ·
          {{ Object.values(draft.guideNotes).flat().length }} ejemplos del
          almacén · {{ draft.guideStudy.words.length }} palabras propias ·
          {{ draft.guideStudy.favorites.length }} favoritas ·
          {{ draft.promotions.length }} promociones. Se reemplazarán todos tus
          datos y ajustes.
        </p>
        <button class="bad" @click="restore">Confirmar y reemplazar</button
        ><button @click="draft = null">Cancelar</button></template
      >
    </section>
  </div>
</template>
