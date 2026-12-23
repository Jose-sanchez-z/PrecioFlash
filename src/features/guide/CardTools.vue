<script setup>
import { ref, computed } from 'vue'
import { Heart, Bookmark, Check, Link2 } from 'lucide-vue-next'
import { state, change, products } from '../../data/store'
import { money, normalize } from '../../domain/products'
import { toggle, linkProduct } from '../../domain/notebook'
const props = defineProps({ id: String })
const query = ref(''),
  error = ref(false)
const study = computed(() => state.value.guideStudy)
const linked = computed(() => study.value.links[props.id] || [])
const list = computed(() =>
  products.value
    .filter((p) =>
      normalize([p.name, p.category, p.code].join(' ')).includes(
        normalize(query.value),
      ),
    )
    .sort(
      (a, b) =>
        Number(linked.value.includes(b.id)) -
        Number(linked.value.includes(a.id)),
    ),
)
async function save(fn) {
  error.value = !(await change((s) => fn(s.guideStudy)))
}
</script>
<template>
  <div class="pair flags">
    <button
      v-for="(label, key) in { favorites: 'Favorita', difficult: 'Me cuesta' }"
      :key="key"
      :aria-pressed="study[key].includes(id)"
      :class="{ chosen: study[key].includes(id) }"
      @click="save((data) => toggle(data[key], id))"
    >
      <component
        :is="key === 'favorites' ? Heart : Bookmark"
        :size="18"
        :fill="study[key].includes(id) ? 'currentColor' : 'none'"
      />{{ label }}
    </button>
  </div>
  <details class="connections">
    <summary><Link2 :size="17" /> Mis productos · {{ linked.length }}</summary>
    <div class="stack">
      <small v-if="!products.length"
        >Registra un producto en Productos para asociarlo aquí.</small
      >
      <template v-else>
        <input
          v-model="query"
          type="search"
          placeholder="Buscar por producto o código"
          aria-label="Buscar mis productos"
        />
        <small>Toca para asociar o quitar. Los archivados se ocultan.</small>
        <div class="stack linked-products">
          <button
            v-for="p in list"
            :key="p.id"
            class="between text-left"
            :aria-pressed="linked.includes(p.id)"
            :class="{ chosen: linked.includes(p.id) }"
            @click="save((data) => linkProduct(data, id, p.id))"
          >
            <span
              >{{ p.name
              }}<small
                >{{ p.code || p.category }} · {{ money(p.price) }}</small
              ></span
            ><Check v-if="linked.includes(p.id)" :size="20" />
          </button>
          <small v-if="!list.length">Sin coincidencias.</small>
        </div>
      </template>
    </div>
  </details>
  <small v-if="error" class="bad">No se pudo guardar el cambio.</small>
</template>
