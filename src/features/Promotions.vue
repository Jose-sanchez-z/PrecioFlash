<script setup>
import { ref, computed } from 'vue'
import { change, state, cats } from '../data/store'
import { validPromotion } from '../data/backup'
import { uid } from '../domain/products'
const name = ref(''),
  type = ref('pct_total'),
  n = ref(2),
  value = ref(10),
  categories = ref([])
const rule = computed(() => ({
  id: uid(),
  name: name.value.trim(),
  active: true,
  type: type.value,
  params: { n: n.value, [type.value === 'nxm' ? 'm' : 'pct']: value.value },
  categories: categories.value.length ? [...categories.value] : null,
}))
async function add() {
  if (
    await change((s) => s.promotions.push(rule.value), 'Promoción agregada')
  ) {
    name.value = ''
    categories.value = []
  }
}
</script>
<template>
  <div class="stack">
    <p>
      Se aplica la promoción más favorable, sin acumular. En NxM se descuentan
      las prendas más baratas.
    </p>
    <section v-for="r in state.promotions" class="panel stack">
      <label class="between"
        >{{ r.name
        }}<input
          type="checkbox"
          :checked="r.active"
          @change="
            change(
              (s) =>
                (s.promotions.find((q) => q.id === r.id).active = !r.active),
            )
          "
      /></label>
      <p>
        {{
          r.type === 'nxm'
            ? r.params.n + '×' + r.params.m
            : r.params.pct +
              ' % ' +
              (r.type === 'pct_total' ? 'desde ' : 'en la prenda n.º ') +
              r.params.n
        }}
        · {{ r.categories?.join(', ') || 'Todas' }}
      </p>
      <button
        @click="
          change(
            (s) => (s.promotions = s.promotions.filter((q) => q.id !== r.id)),
            'Promoción eliminada',
            true,
          )
        "
      >
        Eliminar
      </button>
    </section>
    <label>Nombre<input v-model="name" maxlength="80" /></label>
    <label
      >Regla<select v-model="type" @change="value = type === 'nxm' ? 1 : 10">
        <option value="pct_total">
          Porcentaje sobre el total desde N prendas
        </option>
        <option value="nxm">Lleva N y paga M</option>
        <option value="pct_nth">Porcentaje en la N-ésima más barata</option>
      </select></label
    >
    <div class="pair">
      <label>Prendas (N)<input type="number" v-model="n" min="1" /></label
      ><label
        >{{ type === 'nxm' ? 'Paga (M)' : 'Porcentaje'
        }}<input type="number" v-model="value" min="1"
      /></label>
    </div>
    <p>Sin selección se aplica a todas las categorías.</p>
    <label v-for="c in cats" class="between"
      >{{ c }}<input type="checkbox" :value="c" v-model="categories"
    /></label>
    <button :disabled="!validPromotion(rule)" class="primary" @click="add">
      Agregar promoción
    </button>
  </div>
</template>
