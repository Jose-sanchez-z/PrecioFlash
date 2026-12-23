<script setup>
import { ref, computed } from 'vue'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { state, change } from '../../data/store'
import { saveWord } from '../../domain/notebook'
const props = defineProps({ entry: Object })
const words = computed(() => state.value.guideStudy.words)
const draft = ref({ ...props.entry }),
  busy = ref(false),
  error = ref(false)
function edit(w, event) {
  draft.value = { ...w }
  event.currentTarget.closest('dialog').scrollTop = 0
}
async function save(remove = false) {
  if (busy.value) return
  busy.value = true
  const value = { ...draft.value }
  const ok = await change(
    ({ guideStudy: s }) => {
      if (remove) s.words = s.words.filter((w) => w.id !== value.id)
      else saveWord(s, value)
    },
    remove ? 'Palabra eliminada' : 'Palabra guardada',
    true,
  )
  error.value = !ok
  if (ok) draft.value = {}
  busy.value = false
}
</script>
<template>
  <div class="stack">
    <form class="stack" @submit.prevent="save()">
      <label
        >Lo que dijo el cliente<input
          maxlength="250"
          required
          v-model.trim="draft.phrase"
          placeholder="Ej. Busco un tubito"
          autofocus
      /></label>
      <label
        >Significado (opcional)<input
          maxlength="400"
          v-model.trim="draft.meaning"
          placeholder="Puedes completarlo después"
      /></label>
      <small>Guarda solo la expresión, sin datos personales.</small>
      <button class="primary" :disabled="busy || !draft.phrase">
        {{ draft.id ? 'Guardar cambios' : 'Guardar palabra' }}
      </button>
      <template v-if="draft.id"
        ><button type="button" @click="draft = {}">
          <Plus :size="17" />Otra palabra
        </button>
        <button type="button" class="bad" @click="save(true)">
          <Trash2 :size="16" />Eliminar palabra
        </button></template
      >
      <small v-if="error" class="bad"
        >No se pudo guardar. Vuelve a abrir la palabra.</small
      >
    </form>
    <h3>Mis palabras · {{ words.length }}</h3>
    <button
      v-for="w in words"
      :key="w.id"
      class="between text-left"
      @click="edit(w, $event)"
    >
      <span
        >{{ w.phrase
        }}<small>{{ w.meaning || 'Pendiente de significado' }}</small></span
      ><Pencil :size="17" />
    </button>
  </div>
</template>
