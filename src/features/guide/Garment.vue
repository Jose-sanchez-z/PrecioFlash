<script setup>
import { ref, computed } from 'vue'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { state, change } from '../../data/store'
import { picture } from './images'
import { sections } from '../../data/garments'
import { sources } from '../../data/extras'
import CardTools from './CardTools.vue'
import Listen from './Listen.vue'
const props = defineProps({ card: Object })
const notes = computed(() => state.value.guideNotes[props.card.id] || [])
const fields = { phrase: 'Lo piden', presentation: 'Se vende', sizes: 'Tallas' }
const draft = ref(null),
  index = ref(-1),
  busy = ref(false),
  error = ref('')
let original
function edit(i) {
  index.value = i
  original = notes.value[i]
  const { phrase, presentation, sizes } = original || props.card
  draft.value = { phrase, presentation, sizes }
  error.value = ''
}
async function save(remove = false) {
  if (busy.value) return
  busy.value = true
  const data = { ...draft.value }
  const ok = await change(
    (s) => {
      const list = (s.guideNotes[props.card.id] ??= [])
      if (index.value === -1) list.push(data)
      else {
        if (JSON.stringify(list[index.value]) !== JSON.stringify(original))
          throw Error('Este ejemplo cambió. Vuelve a abrirlo.')
        if (remove) list.splice(index.value, 1)
        else list[index.value] = data
      }
    },
    remove ? 'Ejemplo eliminado' : 'Ejemplo guardado',
    true,
  )
  busy.value = false
  if (ok) {
    draft.value = null
    error.value = ''
  } else error.value = 'No se pudo guardar. Cierra la ficha y vuelve a abrirla.'
}
</script>
<template>
  <div class="stack">
    <img class="guide-detail" :src="picture(card)" :alt="card.name" />
    <div class="between">
      <strong v-if="card.extra"
        >Extra · {{ sections[card.section].name }}</strong
      >
      <small v-else>{{ card.audience }} · Guía, pág. {{ card.page }}</small
      ><Listen :word="card.name" />
    </div>
    <CardTools :id="card.id" />
    <h3>{{ card.description }}</h3>
    <div class="guide-quote">“{{ card.phrase }}”</div>
    <p>
      <b>Se vende</b> · {{ card.presentation }}<br /><b>Tallas</b> ·
      {{ card.sizes }}
    </p>
    <small v-if="card.page === 20">Las tallas van por cintura.</small>
    <small
      >Las frases, presentaciones y tallas son orientativas: cambian según la
      región, la marca y el almacén. Confirme con la tabla de cada marca y el
      probador.</small
    >
    <template v-if="card.extra">
      <div class="reference-row">
        <strong>Para atender</strong>
        <p>{{ card.tip }}</p>
      </div>
      <details class="extra-source">
        <summary>Fuentes de la ficha</summary>
        <p>{{ card.source }}</p>
        <small v-if="!card.source.startsWith('WN')">{{ sources.shop }}</small>
        <small v-if="card.source.includes('WN')">WN · {{ sources.wn }}</small>
        <small
          >Las referencias identifican la categoría y sus características. Las
          frases, las pintas y los consejos son propuestas de práctica de
          PrecioFlash.</small
        >
      </details>
    </template>
    <h3>Mi almacén</h3>
    <form v-if="draft" class="stack" @submit.prevent="save()">
      <label v-for="(label, k) in fields" :key="k"
        >{{ label }}<input required v-model.trim="draft[k]" maxlength="250"
      /></label>
      <p class="bad" v-if="error">{{ error }}</p>
      <button
        :disabled="busy || Object.values(draft).some((x) => !x)"
        class="primary"
      >
        Guardar ejemplo
      </button>
      <button v-if="index >= 0" class="bad" type="button" @click="save(true)">
        <Trash2 :size="17" />Eliminar ejemplo
      </button>
      <button type="button" @click="draft = null">Cancelar</button>
    </form>
    <template v-else>
      <button
        v-for="(n, i) in notes"
        :key="i"
        class="between text-left"
        @click="edit(i)"
      >
        <span
          >“{{ n.phrase }}”<small
            >{{ n.presentation }} · {{ n.sizes }}</small
          ></span
        ><Pencil :size="18" />
      </button>
      <button @click="edit(-1)"><Plus :size="18" />Añadir ejemplo</button>
    </template>
  </div>
</template>
