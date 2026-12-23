<script setup>
import { computed, ref } from 'vue'
import { ArrowLeft, Check, X, ArrowRight } from 'lucide-vue-next'
import { state, change } from '../../data/store'
import { optionsFor, recordGuide } from '../../domain/guide'
import { shuffle } from '../../domain/quiz'
import { picture } from './images'
const props = defineProps({ cards: Array })
defineEmits(['exit'])
// Al corregir un error, la lista de pendientes puede cambiar en plena ronda.
const initialCards = [...props.cards]
const queue = ref([]),
  pos = ref(0),
  chosen = ref(null),
  missed = ref([]),
  busy = ref(false)
const question = computed(() => queue.value[pos.value])
const target = computed(() => question.value.card)
const correct = computed(() => target.value.id === chosen.value?.id)
function start(cards) {
  queue.value = shuffle(cards).map((card) => {
    const variants = state.value.guideNotes[card.id] || []
    const example = variants.length ? shuffle(variants)[0] : card
    return { card, example, choices: optionsFor(card) }
  })
  pos.value = 0
  chosen.value = null
  missed.value = []
  window.scrollTo(0, 0)
}
async function answer(option) {
  if (busy.value || chosen.value) return
  busy.value = true
  const saved = await change((s) => recordGuide(s, target.value.id, option.id))
  busy.value = false
  if (!saved) return
  chosen.value = option
  if (!correct.value) missed.value.push(target.value)
}
function next() {
  chosen.value = null
  pos.value++
  window.scrollTo(0, 0)
}
start(initialCards)
</script>
<template>
  <div class="session stack customer">
    <div class="row">
      <button aria-label="Volver a la guía" class="icon" @click="$emit('exit')">
        <ArrowLeft />
      </button>
      <h2>Atiende al cliente</h2>
    </div>
    <template v-if="question">
      <div class="between">
        <small
          >{{ target.audience }} ·
          {{
            question.example === target
              ? target.extra
                ? 'Práctica'
                : 'Guía'
              : 'Mi almacén'
          }}</small
        ><b>{{ pos + 1 }} / {{ queue.length }}</b>
      </div>
      <progress :value="pos + Number(!!chosen)" :max="queue.length" />
      <div class="guide-quote">“{{ question.example.phrase }}”</div>
      <small>{{
        chosen
          ? 'Compara tu respuesta'
          : target.id === 'pdf-23-04' && question.example === target
            ? '¿Qué diseño quiere evitar?'
            : '¿Qué le mostrarías?'
      }}</small>
      <div class="pair">
        <button
          v-for="(item, i) in question.choices"
          :key="item.id"
          class="guide-option"
          :disabled="!!chosen || busy"
          :class="{
            right: chosen && target.id === item.id,
            wrong: chosen?.id === item.id && !correct,
          }"
          :aria-label="chosen ? item.name : 'Opción ' + (i + 1)"
          @click="answer(item)"
        >
          <img :src="picture(item)" alt="" />
          <i v-if="chosen && (chosen.id === item.id || target.id === item.id)"
            ><Check v-if="item.id === target.id" /><X v-else
          /></i>
        </button>
      </div>
      <div v-if="chosen" class="stack feedback" role="status">
        <div>
          <h3 :class="correct ? 'good' : 'bad'">
            {{ correct ? '¡Correcto!' : 'Revisa la diferencia' }}
          </h3>
          <b>{{ target.name }}</b> · {{ target.description }}
          <p v-if="!correct">
            Elegiste {{ chosen.name }}. {{ chosen.description }}
          </p>
        </div>
        <button class="primary" @click="next">
          {{ pos === queue.length - 1 ? 'Ver resultado' : 'Siguiente'
          }}<ArrowRight :size="18" />
        </button>
      </div>
    </template>
    <section v-else class="panel stack">
      <h1>{{ queue.length - missed.length }} de {{ queue.length }} aciertos</h1>
      <template v-if="missed.length">
        <p>Vuelve a mirar estas fichas</p>
        <div v-for="g in missed" :key="g.id" class="row">
          <img :src="picture(g)" width="74" alt="" /><span
            >{{ g.name }}<small>{{ g.description }}</small></span
          >
        </div>
        <button class="primary" @click="start(missed)">
          Repasar los errores
        </button>
      </template>
      <button @click="start(initialCards)">Repetir práctica</button>
      <button @click="$emit('exit')">Volver al catálogo</button>
    </section>
  </div>
</template>
