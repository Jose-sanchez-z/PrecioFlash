<script setup>
import { computed, ref } from 'vue'
import { ChevronRight, X, Delete } from 'lucide-vue-next'
import { shuffle } from '../domain/quiz'
import { floorPrice, offerFor, accept } from '../domain/negotiation'
import {
  checkout,
  total,
  round,
  breakdown,
  denominations,
} from '../domain/cashier'
import { money } from '../domain/products'
import { settings, state, notify } from '../data/store'
const props = defineProps({ pool: Array })
const emit = defineEmits(['active'])
const names = {
  deal: 'Negociación',
  floor: 'Total mínimo',
  normal: 'Total a precio normal',
  cash: 'Caja y vueltos',
  bills: 'Armar el vuelto',
  percent: 'Porcentajes',
  round: 'Redondeos',
}
const mode = ref(''),
  basket = ref([]),
  task = ref({}),
  given = ref(''),
  result = ref(null),
  pieces = ref([]),
  score = ref(0),
  count = ref(0)
const amount = computed(() =>
  mode.value === 'bills'
    ? pieces.value.reduce((a, b) => a + b, 0)
    : Number(given.value),
)
function exit() {
  mode.value = ''
  emit('active', false)
  score.value = count.value = 0
}
function start(k) {
  const pool = shuffle(
    props.pool.filter(
      (p) => !['deal', 'floor'].includes(k) || p.minState !== 'unknown',
    ),
  )
  if (!pool.length)
    return notify('Confirma un mínimo o un precio fijo para practicar.')
  const p = pool[0]
  const items = ['deal', 'percent', 'round'].includes(k)
    ? [p]
    : Array.from(
        { length: 2 + Math.floor(Math.random() * 3) },
        (_, i) => pool[i % pool.length],
      )

  let answer,
    prompt,
    lines = []
  if (k === 'deal') {
    const offer = offerFor(p)
    prompt = 'Te ofrecen ' + money(offer)
    answer = accept(p, offer)
    lines = [
      (p.minState === 'set' ? 'Mínimo: ' : 'Precio fijo: ') +
        money(floorPrice(p)) +
        ' · Oferta: ' +
        money(offer),
    ]
  } else if (k === 'percent' || k === 'round') {
    const n = shuffle(k === 'percent' ? [10, 15, 20, 30] : [100, 500, 1000])[0]
    prompt =
      k === 'percent'
        ? '¿Cuánto es el ' +
          n +
          ' % de ' +
          money(p.price) +
          ' al peso más cercano?'
        : 'Redondea ' +
          money(p.price) +
          ' al múltiplo de ' +
          money(n) +
          ' más cercano'
    answer =
      k === 'percent' ? Math.round((p.price * n) / 100) : round(p.price, n)
  } else if (k === 'floor' || k === 'normal') {
    answer = total(items, k === 'floor')
    prompt = '¿Cuánto debes cobrar en total?'
    lines = [
      items
        .map((q) => money(k === 'floor' ? floorPrice(q) : q.price))
        .join(' + '),
    ]
  } else {
    const invoice = checkout(
      items,
      state.value.promotions,
      settings.value.rounding,
    )
    const { pieces: optimal, remainder } = breakdown(invoice.change)
    if (k === 'bills' && remainder)
      return notify(
        'El vuelto requiere fracciones de $50. Activa el redondeo en Ajustes.',
      )
    answer = invoice.change
    prompt =
      'Total ' + money(invoice.due) + ' · Paga con ' + money(invoice.paid)
    lines = [
      ...invoice.lines,
      'Desglose: ' +
        optimal.map((x) => x.count + ' × ' + money(x.d)).join(' + ') +
        (remainder
          ? ' · Restan ' + money(remainder) + ' sin moneda disponible'
          : ''),
    ]
  }
  window.scrollTo(0, 0)
  basket.value = items
  task.value = { answer, prompt, lines }
  given.value = ''
  pieces.value = []
  result.value = null
  mode.value = k
  emit('active', true)
}
function submit(value) {
  result.value = value === task.value.answer
  count.value++
  if (result.value) score.value++
}
</script>
<template>
  <template v-if="!mode"
    ><h2>Simulaciones</h2>
    <button v-for="(name, k) in names" class="linkrow" @click="start(k)">
      {{ name }}<ChevronRight /></button
  ></template>
  <template v-else>
    <div class="between">
      <h2>{{ names[mode] }} · {{ score }}/{{ count }}</h2>
      <button aria-label="Salir" @click="exit"><X /></button>
    </div>
    <section class="panel stack">
      <div v-for="p in basket" class="between">
        {{ p.name
        }}<b v-if="['cash', 'bills'].includes(mode)">{{ money(p.price) }}</b>
      </div>
      <h2>{{ task.prompt }}</h2>
    </section>
    <template v-if="result !== null"
      ><h2 :class="result ? 'good' : 'bad'">
        {{ result ? '¡Correcto!' : 'Respuesta incorrecta' }} ·
        {{
          mode === 'deal'
            ? task.answer
              ? 'Aceptar'
              : 'Rechazar'
            : money(task.answer)
        }}
      </h2>
      <p v-if="mode !== 'deal' && !result">Tu respuesta: {{ money(amount) }}</p>
      <p v-for="line in task.lines">{{ line }}</p>
      <button class="primary" @click="start(mode)">Siguiente</button></template
    >
    <div v-else-if="mode === 'deal'" class="pair">
      <button @click="submit(false)">Rechazar</button
      ><button class="primary" @click="submit(true)">Aceptar</button>
    </div>
    <template v-else>
      <template v-if="mode === 'bills'"
        ><div class="between">
          <strong>Armado: {{ money(amount) }}</strong
          ><button aria-label="Quitar último" @click="pieces.pop()">
            <Delete />
          </button>
        </div>
        <div class="pad bills">
          <button v-for="d in denominations" @click="pieces.push(d)">
            {{ money(d) }}
          </button>
        </div></template
      >
      <label v-else
        >Respuesta en pesos · {{ money(amount)
        }}<input
          inputmode="numeric"
          placeholder="Pesos completos"
          maxlength="14"
          v-model="given"
          @input="given = $event.target.value.replace(/\D/g, '')"
      /></label>
      <button
        class="primary"
        :disabled="mode !== 'bills' && !given"
        @click="submit(amount)"
      >
        Enviar
      </button>
    </template>
  </template>
</template>
