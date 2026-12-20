<script setup>
import { computed, ref, reactive, nextTick, onMounted } from 'vue'
import { current, settings, today, change, open, products } from '../data/store'
import {
  duplicate,
  parsePrice,
  money,
  validProduct,
  margin,
  saveProduct,
  categories,
} from '../domain/products'
const fresh = (category) => ({
  name: '',
  category,
  description: '',
  code: '',
  price: '',
  minPrice: '',
  minState: 'unknown',
  uncertain: false,
})
const original = current.value
const form = reactive(fresh(''))
const thousands = ref(settings.value.thousandsInput),
  nameInput = ref(),
  match = ref(),
  busy = ref(false)
const raw = (n) =>
  !n ? '' : thousands.value && n < 100 ? String(n).padStart(3, '0') : String(n)
if (original) {
  for (const key in form) form[key] = original[key]
  form.price = raw(original.price)
  form.minPrice = raw(original.minPrice)
}
const popular = computed(() => {
  const counts = new Map()
  for (const p of products.value)
    counts.set(p.category, (counts.get(p.category) || 0) + 1)
  return [
    ...new Set([
      ...categories(
        [...products.value].sort((a, b) => b.updatedAt - a.updatedAt),
      ).slice(0, 3),
      ...[...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a)),
    ]),
  ].slice(0, 8)
})
const fields = computed(() => ({
  ...form,
  name: form.name.trim(),
  category: form.category.trim(),
  price: parsePrice(form.price, thousands.value),
  minPrice:
    form.minState === 'set' ? parsePrice(form.minPrice, thousands.value) : null,
}))
function focus() {
  nameInput.value?.focus()
  nameInput.value?.closest('dialog')?.scrollTo(0, 0)
}
onMounted(() => nextTick(focus))
let again = false
function submit(more) {
  again = more
  if (!original) {
    match.value = duplicate(products.value, fields.value)
    if (match.value) return
  }
  save(original)
}
async function save(target) {
  if (busy.value) return
  busy.value = true
  const data = { ...fields.value }
  if (target) data.id = target.id
  const ok = await change(
    (s) => {
      const old = target && s.products.find((p) => p.id === target.id)
      if (target && old?.updatedAt !== target.updatedAt)
        throw Error('El producto cambió. Vuelve a abrirlo.')
      if (target && !original)
        saveProduct(
          s,
          {
            id: target.id,
            price: data.price,
            minState: data.minState,
            minPrice: data.minPrice,
            uncertain: data.uncertain,
            name: target.name,
            category: target.category,
          },
          today.value,
        )
      else saveProduct(s, data, today.value)
    },
    target ? 'Producto actualizado' : 'Producto guardado',
    true,
  )
  busy.value = false
  if (!ok) return
  match.value = null
  if (!again) return open('')
  Object.assign(form, fresh(data.category))
  await nextTick()
  focus()
}
</script>
<template>
  <div v-if="match" class="stack">
    <h2>¿Es el mismo producto?</h2>
    <p>{{ match.name }} · {{ match.category }} · {{ money(match.price) }}</p>
    <p>{{ match.description }} {{ match.code }}</p>
    <button class="primary" @click="save(match)">Actualizar precio</button
    ><button @click="save()">Crear otro</button
    ><button @click="match = null">Volver</button>
  </div>
  <form v-else class="stack" @submit.prevent="submit(!original)">
    <label
      >Nombre<input
        ref="nameInput"
        v-model="form.name"
        maxlength="120"
        placeholder="Ej. Camiseta básica"
        list="names"
        required
    /></label>
    <datalist id="names">
      <option v-for="p in products" :key="p.id" :value="p.name" />
    </datalist>
    <label
      >Categoría<input
        v-model="form.category"
        maxlength="80"
        placeholder="Escribe o elige una categoría"
        list="categories"
        required
    /></label>
    <datalist id="categories">
      <option v-for="c in categories(products)" :key="c">{{ c }}</option>
    </datalist>
    <div class="chips" v-if="popular.length">
      <button
        v-for="c in popular"
        type="button"
        :class="{ chosen: form.category === c }"
        @click="form.category = c"
      >
        {{ c }}
      </button>
    </div>
    <div class="between">
      <b>Precio</b
      ><button
        type="button"
        class="chip"
        :class="{ chosen: thousands }"
        @click="thousands = !thousands"
      >
        {{ thousands ? 'Miles · 45 = $45.000' : 'Pesos · 45 = $45' }}
      </button>
    </div>
    <div class="row">
      <input
        aria-label="Precio"
        inputmode="numeric"
        maxlength="12"
        v-model="form.price"
        :placeholder="thousands ? '45' : '45000'"
      /><strong v-if="fields.price !== null"
        >= {{ money(fields.price) }}</strong
      >
    </div>
    <b>Mínimo</b>
    <div class="chips">
      <button
        type="button"
        v-for="(text, k) in {
          set: 'Con mínimo',
          none: 'Sin mínimo (precio fijo)',
          unknown: 'No lo sé todavía',
        }"
        :class="{ chosen: form.minState === k }"
        @click="form.minState = k"
      >
        {{ text }}
      </button>
    </div>
    <template v-if="form.minState === 'set'"
      ><div class="row">
        <input
          aria-label="Mínimo"
          inputmode="numeric"
          v-model="form.minPrice"
          maxlength="12"
          placeholder="Mínimo"
        /><strong v-if="fields.minPrice !== null"
          >= {{ money(fields.minPrice) }}</strong
        >
      </div>
      <small :class="{ bad: fields.minPrice > fields.price }">{{
        fields.minPrice > fields.price
          ? 'El mínimo supera el precio'
          : margin(fields)
      }}</small></template
    >
    <label class="between"
      >No estoy seguro<input type="checkbox" v-model="form.uncertain"
    /></label>
    <label
      >Descripción opcional<input
        v-model="form.description"
        maxlength="500"
        placeholder="Color, estilo, marca…"
    /></label>
    <label>Código opcional<input v-model="form.code" maxlength="80" /></label>
    <div class="stickyActions">
      <button class="primary" :disabled="busy || !validProduct(fields)">
        {{ original ? 'Guardar cambios' : 'Guardar y agregar otro' }}</button
      ><button
        v-if="!original"
        type="button"
        :disabled="busy || !validProduct(fields)"
        @click="submit(false)"
      >
        Guardar
      </button>
    </div>
  </form>
</template>
