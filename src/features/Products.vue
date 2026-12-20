<script setup>
defineProps({ root: Boolean })
import { ref, computed } from 'vue'
import {
  state,
  products,
  cats,
  open,
  change,
  current as p,
  sheet,
  examples,
  today,
} from '../data/store'
import {
  saveProduct,
  normalize,
  money,
  minimum,
  margin,
  pending,
  removeProduct,
  categories,
  rename,
} from '../domain/products'
import { streak } from '../domain/dates'
import { Search, ChevronRight, ListChecks } from 'lucide-vue-next'
const search = ref(''),
  cat = ref(''),
  filter = ref('Todos'),
  order = ref('Recientes'),
  from = ref(''),
  to = ref('')
const errors = computed(() => {
  const counts = new Map()
  for (const a of state.value.attempts)
    if (!a.correct) counts.set(a.productId, (counts.get(a.productId) || 0) + 1)
  return counts
})
function fails(q) {
  return errors.value.get(q.id) || 0
}
const filters = {
  Todos: () => true,
  'Sin mínimo confirmado': (q) => q.minState === 'unknown',
  'Para verificar': (q) => q.uncertain,
  Difíciles: fails,
  Actualizados: (q) => q.history.length,
  Archivados: (q) => q.archived,
}
const orders = {
  Recientes: (a, b) => b.updatedAt - a.updatedAt,
  Nombre: (a, b) => a.name.localeCompare(b.name, 'es'),
  Categoría: (a, b) => a.category.localeCompare(b.category, 'es'),
  Dificultad: (a, b) => fails(b) - fails(a),
}
const list = computed(() =>
  (filter.value === 'Archivados' ? state.value.products : products.value)
    .filter(
      (q) =>
        filters[filter.value](q) &&
        (!cat.value || cat.value === q.category) &&
        normalize(
          [q.name, q.category, q.description, q.code].join(' '),
        ).includes(normalize(search.value)),
    )
    .sort(orders[filter.value === 'Difíciles' ? 'Dificultad' : order.value]),
)
async function update(fn, label) {
  if (await change(fn, label, true)) open('')
}
const confirmed = ref('')
async function confirmMin(n) {
  const { id, name, category, price } = p.value
  if (
    await change(
      (s) =>
        saveProduct(
          s,
          {
            id,
            name,
            category,
            price,
            minState: n === null ? 'none' : 'set',
            minPrice: n,
            uncertain: false,
          },
          today.value,
        ),
      'Mínimo confirmado',
      true,
    )
  )
    open('Completar y verificar')
}
function confirmItem(q) {
  change(
    (s) => {
      s.products.find((x) => x.id === q.id).uncertain = false
    },
    'Dato confirmado',
    true,
  )
}
</script>
<template>
  <div v-if="!root && sheet === 'Confirmar mínimo' && p" class="stack">
    <h3>{{ p.name }} · {{ money(p.price) }}</h3>
    <label
      >Mínimo confirmado en pesos<input
        inputmode="numeric"
        v-model="confirmed"
        placeholder="Ej. 40000"
    /></label>
    <button
      :disabled="
        !/^\d+$/.test(confirmed) ||
        Number(confirmed) <= 0 ||
        Number(confirmed) > p.price
      "
      class="primary"
      @click="confirmMin(Number(confirmed))"
    >
      Confirmar mínimo
    </button>
    <button @click="confirmMin(null)">Sin mínimo (precio fijo)</button>
  </div>
  <div v-else-if="!root && sheet === 'Detalle'" class="stack">
    <template v-if="p"
      ><h2>{{ p.name }}</h2>
      <p>
        {{ [p.category, p.code, p.description].filter(Boolean).join(' · ') }}
      </p>
      <strong v-if="p.uncertain">Para verificar</strong>
      <h3>Precio {{ money(p.price) }} · Mínimo {{ minimum(p) }}</h3>
      <p>{{ margin(p) }}</p>
      <button class="primary" @click="open('Editar producto', p.id)">
        Editar
      </button>
      <button
        @click="
          update(
            (s) => {
              s.products.find((q) => q.id === p.id).archived = !p.archived
            },
            p.archived ? 'Producto restaurado' : 'Producto archivado',
          )
        "
      >
        {{ p.archived ? 'Restaurar' : 'Archivar' }}
      </button>
      <button
        class="bad"
        @click="update((s) => removeProduct(s, p.id), 'Producto eliminado')"
      >
        Eliminar
      </button>
      <h3>Historial de precios</h3>
      <p v-if="!p.history.length">Sin cambios</p>
      <p v-for="h in p.history">
        {{ new Date(h.at).toLocaleDateString('es-CO') }} ·
        {{ money(h.price) }} · {{ minimum(h) }}
      </p></template
    >
  </div>
  <div v-else-if="!root && sheet === 'Categorías'" class="stack">
    <label
      >Categoría de origen<select v-model="from">
        <option value="">Elegir…</option>
        <option v-for="c in categories(state.products)">{{ c }}</option>
      </select></label
    >
    <label
      >Nuevo nombre o categoría de destino<input
        v-model.trim="to"
        list="dest"
        maxlength="80" /></label
    ><datalist id="dest">
      <option v-for="c in categories(state.products)">{{ c }}</option>
    </datalist>
    <p>
      Si el destino ya existe, los productos y promociones se fusionan en esa
      categoría.
    </p>
    <button
      class="primary"
      :disabled="!from || !normalize(to) || to === from"
      @click="update((s) => rename(s, from, to), 'Categoría actualizada')"
    >
      {{
        categories(state.products).includes(to)
          ? 'Eliminar y reasignar'
          : 'Renombrar'
      }}
    </button>
  </div>
  <div v-else-if="!root && sheet === 'Completar y verificar'" class="stack">
    <p v-if="!products.some(pending)">Todo está confirmado.</p>
    <div v-for="q in products.filter(pending)" class="panel stack">
      <b>{{ q.name }} · {{ money(q.price) }}</b>
      <p>Mínimo · {{ minimum(q) }}</p>
      <div class="row">
        <button
          @click="
            q.minState === 'unknown'
              ? open('Confirmar mínimo', q.id)
              : confirmItem(q)
          "
        >
          Confirmar</button
        ><button @click="open('Editar producto', q.id)">Corregir</button>
      </div>
    </div>
  </div>
  <div v-else class="stack">
    <h1>Productos</h1>
    <p>
      Hoy agregaste {{ state.activity[today]?.added || 0 }} · Racha de registro
      de {{ streak(state.activity, today, 'added') }}
      {{ streak(state.activity, today, 'added') === 1 ? 'día' : 'días' }}
    </p>
    <button class="linkrow" @click="open('Completar y verificar')">
      <ListChecks />Completar y verificar ({{
        products.filter(pending).length
      }})<ChevronRight />
    </button>
    <label class="search"
      ><Search /><input placeholder="Buscar producto o código" v-model="search"
    /></label>
    <div class="row">
      <select aria-label="Categoría" v-model="cat">
        <option value="">Todas las categorías</option>
        <option v-for="c in categories(state.products)">{{ c }}</option></select
      ><select aria-label="Orden" v-model="order">
        <option v-for="(_, k) in orders">{{ k }}</option>
      </select>
    </div>
    <div class="chips">
      <button
        v-for="(_, k) in filters"
        :class="{ chosen: k === filter }"
        @click="filter = k"
      >
        {{ k }}
      </button>
    </div>
    <button
      class="linkrow product"
      v-for="q in list"
      :key="q.id"
      @click="open('Detalle', q.id)"
    >
      <span
        >{{ q.name
        }}<small
          >{{ q.category }}
          {{ q.uncertain ? ' · ⚠ Para verificar' : '' }}</small
        ></span
      ><span
        >{{ money(q.price) }}<small>Mín. {{ minimum(q) }}</small></span
      ><ChevronRight />
    </button>
    <p v-if="!list.length">No hay productos en esta lista.</p>
    <button v-if="!state.products.length" @click="examples">
      Cargar ejemplos
    </button>
  </div>
</template>
