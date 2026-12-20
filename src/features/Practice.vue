<script setup>
import Simulator from './Simulator.vue'
import { ref, computed, onUnmounted } from 'vue'
import { Delete, ChevronRight, X } from 'lucide-vue-next'
import {
  state,
  products,
  cats,
  today,
  settings,
  change,
  open,
  examples,
  notify,
} from '../data/store'
import { money, parsePrice } from '../domain/products'
import { modes, choices, deck, questionType } from '../domain/quiz'
import { keyOf, record, requeue, grade } from '../domain/srs'
const simulating = ref(false)
const props = defineProps({ start: String })
const retry = ref(false)
const mode = ref(''),
  cat = ref(''),
  queue = ref([]),
  card = ref(),
  answers = ref([]),
  result = ref(),
  field = ref(0),
  options = ref([]),
  finished = ref(false),
  busy = ref(false)
const attempts = ref([]),
  run = ref(0),
  best = ref(0),
  now = ref(0),
  started = ref(0),
  shown = ref(0),
  thousands = ref(true)
const pool = computed(() =>
  products.value.filter((p) => !cat.value || p.category === cat.value),
)
const limit = computed(() =>
  retry.value
    ? 0
    : mode.value === 'warm'
      ? 300
      : mode.value === 'speed'
        ? 60
        : 0,
)
const remaining = computed(() =>
  Math.max(0, limit.value - Math.floor((now.value - started.value) / 1000)),
)
const missed = computed(() => [
  ...new Map(
    attempts.value.filter((a) => !a.ok).map((a) => [keyOf(a.card), a.card]),
  ).values(),
])
const hits = computed(() => attempts.value.filter((a) => a.ok).length)
const labels = computed(() =>
  mode.value === 'both'
    ? ['Precio', 'Mínimo']
    : [card.value.facet === 'min' || card.value.fixed ? 'Mínimo' : 'Precio'],
)
const target = computed(() => {
  const { p, facet, fixed } = card.value
  if (mode.value === 'compare') return [p.id]
  if (fixed) return ['Fijo']
  if (mode.value === 'both') return [p.price, p.minPrice ?? 'Fijo']
  return [facet === 'min' ? p.minPrice : p.price]
})
const display = (n) =>
  n === 'Fijo'
    ? 'Precio fijo'
    : typeof n === 'string'
      ? card.value.group.find((p) => p.id === n).name
      : money(n)
const parsed = (n) => (n === 'Fijo' ? n : parsePrice(n, thousands.value))
const clock = setInterval(() => {
  now.value = performance.now()
  if (mode.value && limit.value && !remaining.value && !busy.value)
    finished.value = true
}, 200)
onUnmounted(() => clearInterval(clock))
function start(
  k,
  cards = deck(state.value, k, pool.value, today.value),
  isRetry = false,
) {
  retry.value = isRetry
  if (!cards.length) {
    notify(
      k === 'daily'
        ? 'Ya terminaste el repaso de hoy.'
        : 'Sin preguntas disponibles. Revisa la categoría, los mínimos o los precios.',
    )
    return
  }
  window.scrollTo(0, 0)
  mode.value = k
  queue.value = cards
  attempts.value = []
  run.value = best.value = 0
  finished.value = false
  started.value = now.value = performance.now()
  thousands.value = settings.value.thousandsInput
  next()
}
function next() {
  if (mode.value === 'warm' && attempts.value.length >= 10) {
    finished.value = true
    return
  }
  if (
    !retry.value &&
    !queue.value.length &&
    ['speed', 'marathon'].includes(mode.value)
  )
    queue.value = deck(state.value, mode.value, pool.value, today.value)
  if (!queue.value.length) {
    finished.value = true
    return
  }
  card.value = queue.value.shift()
  const c = card.value
  result.value = null
  answers.value = labels.value.map(() => '')
  field.value = 0
  options.value = []
  if (c.group) options.value = c.group.map((q) => q.id)
  else if (
    mode.value !== 'both' &&
    questionType(state.value.reviews[keyOf(c)], settings.value.questionType) ===
      'choice'
  ) {
    options.value = choices(
      c.fixed ? c.p.price : target.value[0],
      c.p,
      pool.value,
      c.facet,
    )
    if (c.fixed) options.value[options.value.indexOf(c.p.price)] = 'Fijo'
    else if (
      c.facet === 'min' &&
      pool.value.some((p) => p.minState === 'none')
    ) {
      const i = options.value.findIndex((n) => n !== target.value[0])
      options.value[i] = 'Fijo'
    }
  }
  shown.value = now.value = performance.now()
}
function key(k) {
  const i = field.value,
    n = answers.value[i]
  if (k === 'Fijo') answers.value[i] = k
  else if (k === 'del') answers.value[i] = n === 'Fijo' ? '' : n.slice(0, -1)
  else if (n.length < 14) answers.value[i] = (n === 'Fijo' ? '' : n) + k
}
function feedback(ok) {
  if (settings.value.haptics) navigator.vibrate?.(ok ? 35 : [70, 40, 70])
  if (settings.value.sound && window.AudioContext) {
    const ctx = new AudioContext(),
      osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.frequency.value = ok ? 740 : 240
    gain.gain.value = 0.07
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.16)
    osc.onended = () => ctx.close()
  }
}
async function answer(values) {
  if (busy.value || result.value || finished.value) return
  if (limit.value && performance.now() - started.value >= limit.value * 1000) {
    finished.value = true
    return
  }
  const ms = Math.max(0, Math.round(performance.now() - shown.value)),
    at = Date.now()
  const c = card.value,
    checks = target.value.map((n, i) => values[i] === n),
    ok = checks.every(Boolean)
  busy.value = true
  const saved = await change((s) =>
    checks.forEach((correct, i) => {
      if (i && c.p.minState === 'none') return
      const fixedPair = mode.value === 'both' && c.p.minState === 'none'
      record(
        s,
        i ? { p: c.p, facet: 'min' } : c,
        mode.value,
        values[i],
        fixedPair ? ok : correct,
        ms,
        at,
        !c.group && !c.fixed,
      )
    }),
  )
  busy.value = false
  if (!saved) {
    finished.value = true
    return
  }
  attempts.value.push({ card: c, ok, ms })
  run.value = ok ? run.value + 1 : 0
  best.value = Math.max(best.value, run.value)
  queue.value = requeue(queue.value, c, ok)
  const wrong = checks.indexOf(false)
  const diff = target.value[wrong] - values[wrong]
  result.value = {
    ok,
    ms,
    values,
    grade: ['', 'Otra vez', 'Difícil', 'Bien', 'Fácil'][grade(ok, ms)],
    near:
      Math.abs(diff) <= 2000 && diff
        ? 'Casi: ' +
          (diff > 0 ? 'te faltaron ' : 'te pasaste por ') +
          money(Math.abs(diff))
        : '',
  }
  feedback(ok)
}
if (props.start && products.value.length) start(props.start)
</script>
<template>
  <div v-if="!mode" class="stack">
    <h1>Practicar</h1>
    <template v-if="products.length">
      <select v-if="!simulating" v-model="cat" aria-label="Categoría">
        <option value="">Todas las categorías</option>
        <option v-for="c in cats">{{ c }}</option>
      </select>
      <button
        v-if="!simulating"
        class="linkrow"
        v-for="(title, k) in modes"
        @click="start(k)"
      >
        {{ title }}<ChevronRight />
      </button>
      <Simulator :pool="pool" @active="simulating = $event" /> </template
    ><template v-else
      ><p>Agrega tus primeras prendas o practica con datos ficticios.</p>
      <button class="primary" @click="open('Agregar producto')">
        Agregar producto</button
      ><button @click="examples">Cargar ejemplos</button></template
    >
  </div>
  <div v-else-if="finished" class="stack">
    <h1>Resumen</h1>
    <section class="panel stack">
      <h2>{{ hits }} de {{ attempts.length }} aciertos</h2>
      <p>
        Promedio
        {{
          (
            attempts.reduce((v, a) => v + a.ms, 0) /
            (attempts.length || 1) /
            1000
          ).toFixed(1)
        }}
        s · Mejor racha {{ best }}
      </p>
    </section>
    <template v-if="missed.length"
      ><h3>Para repasar</h3>
      <p v-for="c in missed">
        {{ c.p.name }} · {{ c.facet === 'min' ? 'Mínimo' : 'Precio' }}
      </p>
      <button class="primary" @click="start(mode, [...missed], true)">
        Repasar solo los fallados
      </button></template
    >
    <button @click="mode = ''">Volver a practicar</button>
  </div>
  <div v-else class="stack session">
    <div class="between">
      <h2>{{ modes[mode] }}</h2>
      <button class="icon" aria-label="Terminar" @click="finished = true">
        <X />
      </button>
    </div>
    <progress
      :max="limit || attempts.length + queue.length + Number(!result)"
      :value="limit ? limit - remaining : attempts.length"
    />
    <div class="between">
      <b
        >{{
          mode === 'speed'
            ? hits * 100 + ' puntos'
            : attempts.length + ' respuestas'
        }}
        · Racha {{ run }}</b
      ><small
        >{{ mode === 'warm' && !retry ? attempts.length + '/10 · ' : ''
        }}{{ limit ? remaining + ' s · ' : ''
        }}{{ ((result?.ms ?? now - shown) / 1000).toFixed(1) }} s</small
      >
    </div>
    <section class="panel stack text-center" v-if="!card.group">
      <small>{{ card.p.category }} · {{ labels.join(' y ') }}</small>
      <h1>{{ card.p.name }}</h1>
      <p v-if="card.p.description || card.p.code">
        {{ card.p.description }} {{ card.p.code }}
      </p>
    </section>
    <section class="panel stack" v-if="result">
      <h2 :class="result.ok ? 'good' : 'bad'">
        {{ result.ok ? '¡Correcto!' : 'Respuesta incorrecta' }} ·
        {{ result.grade }}
      </h2>
      <p v-if="!result.ok">
        Elegiste {{ result.values.map(display).join(' · ') }}. {{ result.near }}
      </p>
      <h2>{{ target.map(display).join(' · ') }}</h2>
      <p v-if="card.p.minState === 'none'">
        Precio fijo · Este producto no baja.
      </p>
      <button class="primary" @click="next">Continuar</button>
    </section>
    <div v-else-if="options.length" class="pair">
      <button v-for="n in options" class="option" @click="answer([n])">
        <span
          >{{ display(n)
          }}<small v-if="card.group">{{
            card.group.find((p) => p.id === n).description
          }}</small></span
        >
      </button>
    </div>
    <template v-else>
      <div class="pair">
        <button
          v-for="(label, i) in labels"
          :class="{ chosen: field === i }"
          @click="field = i"
        >
          {{ label }} {{ answers[i] ? display(parsed(answers[i])) : '—' }}
        </button>
        <button class="chip" @click="thousands = !thousands">
          {{ thousands ? 'Miles (45 → 45.000)' : 'Pesos' }}
        </button>
        <button v-if="labels[field] === 'Mínimo'" @click="key('Fijo')">
          Precio fijo
        </button>
      </div>
      <div class="pad">
        <button v-for="k in '123456789'" @click="key(k)">{{ k }}</button
        ><button @click="key('del')" aria-label="Borrar"><Delete /></button
        ><button @click="key('0')">0</button
        ><button
          class="primary"
          :disabled="answers.some((a) => parsed(a) === null)"
          @click="answer(answers.map(parsed))"
        >
          Enviar
        </button>
      </div>
    </template>
  </div>
</template>
