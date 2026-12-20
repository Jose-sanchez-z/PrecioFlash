<script setup>
import { computed, ref } from 'vue'
import { state, products, cats, notify } from '../data/store'
import { pending } from '../domain/products'
import { studyPdf } from '../platform/pdf'
const selected = ref([]),
  hard = ref(false),
  busy = ref(false)
const filtered = computed(() =>
  products.value.filter(
    (p) =>
      (!selected.value.length || selected.value.includes(p.category)) &&
      (!hard.value ||
        state.value.attempts.some((a) => a.productId === p.id && !a.correct)),
  ),
)
async function print(title, i) {
  const list = filtered.value.filter((p) => i !== 2 || pending(p))
  if (!list.length) return notify('No hay productos con estos filtros.')
  busy.value = true
  try {
    await studyPdf(title, list, i === 1)
  } catch {
    notify('No se pudo compartir el PDF.')
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="stack">
    <p>Sin selección se incluyen todas las categorías.</p>
    <label v-for="c in cats" class="between"
      >{{ c }}<input type="checkbox" :value="c" v-model="selected"
    /></label>
    <label class="between"
      >Solo difíciles<input type="checkbox" v-model="hard"
    /></label>
    <button
      v-for="(title, i) in [
        'Hoja de práctica',
        'Hoja de respuestas',
        'Lista para verificar',
      ]"
      :disabled="busy"
      @click="print(title, i)"
    >
      {{ title }}
    </button>
  </div>
</template>
