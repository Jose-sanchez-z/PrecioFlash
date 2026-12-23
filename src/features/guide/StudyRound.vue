<script setup>
import { computed, ref, shallowRef, onBeforeUnmount, nextTick } from 'vue'
import { ArrowLeft, Check, X, Timer, ArrowRight } from 'lucide-vue-next'
import { change } from '../../data/store'
import { lessons, modes } from '../../data/study'
import { round, secondsLeft, recordAnswer } from '../../domain/lessons'
import { shuffle } from '../../domain/quiz'
import { picture } from './images'
import Listen from './Listen.vue'
const props = defineProps({ config: Object })
defineEmits(['exit'])
const { mode, lesson } = props.config
const title = lesson != null ? lessons[lesson].name : modes[mode]
const queue = shallowRef([]),
  index = ref(0),
  count = ref(0),
  score = ref(0),
  picked = shallowRef(null),
  misses = shallowRef([]),
  busy = ref(false),
  finished = ref(false),
  retry = ref(false),
  feedback = ref(null)
const q = computed(() => queue.value[index.value])
const tiles = computed(
  () => !!(q.value.options[0].images || q.value.options[0].color),
)
const timed = computed(() => mode === 'shift' && !retry.value)
const percent = computed(() =>
  count.value ? Math.round((100 * score.value) / count.value) : 0,
)
const seconds = ref(300)
let timer
function finish() {
  clearInterval(timer)
  finished.value = true
  window.scrollTo(0, 0)
}
function start(errors) {
  clearInterval(timer)
  retry.value = !!errors
  queue.value = errors
    ? shuffle(errors).map((item) => ({
        ...item,
        options: shuffle(item.options),
      }))
    : round(props.config)
  index.value = score.value = count.value = 0
  misses.value = []
  picked.value = null
  finished.value = false
  window.scrollTo(0, 0)
  if (timed.value) {
    const start = Date.now()
    seconds.value = 300
    timer = setInterval(() => {
      seconds.value = secondsLeft(start, Date.now())
      if (!seconds.value && !busy.value) finish()
    }, 250)
  }
}
onBeforeUnmount(() => clearInterval(timer))
start()
async function answer(option) {
  if (picked.value || busy.value || finished.value) return
  busy.value = true
  const final =
    lesson != null && !retry.value && index.value === queue.value.length - 1
  const result = final
    ? {
        index: lesson,
        percent: Math.round(
          (100 * (score.value + Number(option.correct))) / queue.value.length,
        ),
      }
    : null
  const ok = await change((s) => recordAnswer(s, q.value, option, mode, result))
  busy.value = false
  if (!ok) return
  picked.value = option
  count.value++
  if (option.correct) score.value++
  else misses.value = [...misses.value, q.value]
  await nextTick()
  feedback.value?.scrollIntoView({ block: 'nearest' })
}
function next() {
  if (index.value === queue.value.length - 1) {
    if (!timed.value) return finish()
    queue.value = round({ ...props.config, priority: [] })
    index.value = 0
  } else index.value++
  picked.value = null
  window.scrollTo(0, 0)
}
</script>
<template>
  <div class="session stack customer learning">
    <div class="row">
      <button
        class="icon"
        aria-label="Volver a Aprender"
        @click="$emit('exit')"
      >
        <ArrowLeft />
      </button>
      <h2>{{ title }}</h2>
    </div>
    <template v-if="!finished">
      <div class="between">
        <small>{{ q.context || modes[q.kind] }}</small>
        <b v-if="timed" class="row"
          ><Timer :size="17" />{{ Math.floor(seconds / 60) }}:{{
            String(seconds % 60).padStart(2, '0')
          }}</b
        >
        <b v-else class="shrink-0">{{ index + 1 }} / {{ queue.length }}</b>
      </div>
      <progress
        :value="timed ? 300 - seconds : index + Number(!!picked)"
        :max="timed ? 300 : queue.length"
      />
      <img
        v-if="q.image"
        :src="picture(q.image)"
        class="guide-detail"
        alt="Prenda por identificar"
      />
      <div
        v-if="q.color"
        class="color-sample"
        :style="{ background: q.color }"
      ></div>
      <details v-if="q.prior?.length" :key="index" class="previous-steps">
        <summary>Lo acordado hasta ahora</summary>
        <ol>
          <li v-for="line in q.prior" :key="line">{{ line }}</li>
        </ol>
      </details>
      <div class="guide-quote">{{ q.prompt }}</div>
      <small v-if="q.kind === 'outfit'"
        >Elige una combinación. Hay dos que cumplen lo pedido.</small
      >
      <small v-if="q.kind === 'sizes'"
        >Tallas de ejemplo. Comprueba la tabla de cada marca.</small
      >
      <div :class="tiles ? 'pair' : 'stack'">
        <button
          v-for="(opt, i) in q.options"
          :key="i"
          :disabled="!!picked || busy"
          :class="[
            'study-choice',
            {
              right: picked && opt.correct,
              wrong: picked === opt && !opt.correct,
              tile: tiles,
            },
          ]"
          @click="answer(opt)"
          :aria-label="opt.hidden && !picked ? 'Opción ' + (i + 1) : opt.label"
        >
          <span v-if="opt.images" class="illustrations"
            ><img v-for="g in opt.images" :src="picture(g)" alt=""
          /></span>
          <span
            v-if="opt.color"
            class="color-sample"
            :style="{ background: opt.color }"
          ></span>
          <span v-if="!opt.hidden || picked" class="choice-label">{{
            opt.label
          }}</span>
          <i v-if="picked && (picked === opt || opt.correct)"
            ><Check v-if="opt.correct" :size="17" /><X v-else :size="17"
          /></i>
        </button>
      </div>
      <div
        v-if="picked"
        ref="feedback"
        class="panel stack feedback"
        role="status"
      >
        <div class="between">
          <h3 :class="picked.correct ? 'good' : 'bad'">
            {{ picked.correct ? '¡Muy bien!' : 'Vamos a revisarlo' }}
          </h3>
          <Listen v-if="q.target" :word="q.target.name" />
        </div>
        <p v-if="!picked.correct && picked.why">
          {{ picked.card ? picked.label + ' · ' : '' }}{{ picked.why }}
        </p>
        <b v-if="!picked.correct && !q.target">{{
          q.options
            .filter((o) => o.correct)
            .map((o) => o.label)
            .join(' / ')
        }}</b>
        <div>{{ q.why }}</div>
        <template v-if="q.kind === 'differences'"
          ><small
            v-for="opt in q.options.filter((o) => !o.correct && o !== picked)"
            >{{ opt.label }} · {{ opt.why }}</small
          ></template
        >
        <button class="primary" @click="next">
          {{
            !timed && index === queue.length - 1
              ? 'Ver resultado'
              : 'Siguiente'
          }}<ArrowRight :size="18" />
        </button>
      </div>
      <button v-if="timed" :disabled="busy" @click="finish">
        Terminar repaso · {{ count }} respuestas
      </button>
    </template>
    <section v-else class="panel stack">
      <small>{{ retry ? 'Repaso de errores' : title }}</small>
      <h1>{{ score }} de {{ count }} aciertos</h1>
      <progress :value="score" :max="count || 1" />
      <b v-if="count">{{ percent }} % de aciertos</b>
      <p v-if="lesson != null && !retry">
        {{
          percent >= 80
            ? '¡Etapa completada! Puedes seguir con la próxima.'
            : 'Repite la etapa completa para llegar al 80 %.'
        }}
      </p>
      <button v-if="misses.length" class="primary" @click="start(misses)">
        Repasar errores · {{ misses.length }}
      </button>
      <button @click="start()">Repetir práctica</button>
      <button @click="$emit('exit')">Volver a Aprender</button>
    </section>
  </div>
</template>
