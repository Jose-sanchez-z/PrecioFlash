<script setup>
import { ref, computed } from 'vue'
import {
  ArrowLeft,
  Timer,
  Play,
  Check,
  ChevronRight,
  Image,
  ScanSearch,
  Shapes,
  MessagesSquare,
  MessageCircleQuestion,
  Ruler,
  SwatchBook,
  Columns2,
  Shirt,
  ClipboardCheck,
  Heart,
  Bookmark,
} from 'lucide-vue-next'
import { modes, lessons } from '../../data/study'
import { conversations } from '../../data/cases'
import { state } from '../../data/store'
import { sections } from '../../data/garments'
const props = defineProps({ section: String, lists: Object, page: String })
const emit = defineEmits(['exit', 'run', 'browse', 'update:page'])
const study = computed(() => state.value.guideStudy)
const completed = computed(
  () => lessons.filter((_, i) => study.value.best[i] >= 80).length,
)
const category = ref(props.section),
  client = ref(0)
const visual = { identify: Image, picture: ScanSearch, definition: Shapes }
const descriptions = {
  difficult: [MessageCircleQuestion, 'Ajuste, cambios, garantías y privacidad'],
  sizes: [Ruler, 'Elige una talla inicial y cuándo confirmar'],
  patterns: [SwatchBook, '24 tonos y 18 diseños'],
  differences: [Columns2, 'Compara los detalles de prendas parecidas'],
  outfit: [Shirt, 'Una ocasión, varias combinaciones válidas'],
  exam: [ClipboardCheck, '12 preguntas de prendas, atención y combinaciones'],
}
</script>
<template>
  <div class="stack guide hub">
    <div class="row">
      <button class="icon" aria-label="Volver a la guía" @click="emit('exit')">
        <ArrowLeft />
      </button>
      <h1>Aprender</h1>
    </div>
    <div class="guide-tabs">
      <button
        v-for="(label, id) in {
          modes: 'Práctica',
          route: 'Mi ruta',
          progress: 'Progreso',
        }"
        :aria-pressed="page === id"
        @click="emit('update:page', id)"
      >
        {{ label }}
      </button>
    </div>
    <template v-if="page === 'modes'">
      <button
        class="guide-play primary"
        @click="emit('run', { mode: 'shift', priority: lists.difficult })"
      >
        <Timer :size="28" /><span
          >Antes del turno<small>5 minutos · Repaso de prendas</small></span
        ><i><Play :size="16" fill="currentColor" /></i>
      </button>
      <button class="linkrow" @click="emit('update:page', 'route')">
        <em>{{ completed }}/{{ lessons.length }}</em
        ><span
          >Ruta para principiantes<small
            >Empieza con la atención al cliente</small
          ></span
        ><ChevronRight />
      </button>
      <section class="stack panel">
        <h2>Reconocer prendas</h2>
        <select v-model="category" aria-label="Categoría para practicar">
          <option v-for="(s, k) in sections" :value="k">
            {{ s.audience }} · {{ s.name }}
          </option>
          <option
            v-for="(name, key) in {
              favorites: 'Favoritas',
              difficult: 'Las que me cuestan',
            }"
            :value="key"
            :disabled="!lists[key].length"
          >
            {{ name }} · {{ lists[key].length }}
          </option>
        </select>
        <button
          v-for="(icon, k) in visual"
          class="between"
          @click="emit('run', { mode: k, category })"
        >
          <component :is="icon" :size="19" />{{ modes[k]
          }}<ChevronRight :size="17" />
        </button>
      </section>
      <h2>En el almacén</h2>
      <section class="stack panel">
        <div class="row">
          <MessagesSquare class="active" />
          <h3>Cliente completo</h3>
        </div>
        <p>
          Practica los 7 pasos de una venta. Después de cada respuesta verás
          cómo continuar.
        </p>
        <select v-model="client" aria-label="Caso de venta">
          <option v-for="(person, i) in conversations" :value="i">
            {{ person.name }}
          </option>
        </select>
        <button
          class="primary"
          @click="emit('run', { mode: 'conversation', client })"
        >
          Iniciar conversación
        </button>
      </section>
      <button
        v-for="([icon, hint], key) in descriptions"
        :key="key"
        class="linkrow"
        @click="emit('run', { mode: key })"
      >
        <em><component :is="icon" /></em
        ><span
          >{{ modes[key] }}<small>{{ hint }}</small></span
        ><ChevronRight />
      </button>
    </template>
    <template v-else-if="page === 'route'">
      <section class="panel stack">
        <h2>{{ completed }} de {{ lessons.length }} etapas</h2>
        <progress :value="completed" :max="lessons.length" />
        <p>
          Empieza por la primera pendiente. Logra al menos un 80 % de aciertos
          en una ronda completa para marcarla. Puedes repetir cualquier etapa.
        </p>
      </section>
      <button
        v-for="(lesson, i) in lessons"
        class="linkrow"
        :key="i"
        @click="emit('run', { lesson: i })"
      >
        <em
          ><Check v-if="study.best[i] >= 80" /><b v-else>{{ i + 1 }}</b></em
        ><span
          >{{ lesson.name }}<small>{{ lesson.hint }}</small
          ><small v-if="study.best[i] != null" class="active"
            >Mejor resultado · {{ study.best[i] }} %</small
          ></span
        ><ChevronRight />
      </button>
    </template>
    <template v-else>
      <div class="pair flags">
        <button @click="emit('browse', 'favorites')">
          <Heart :size="16" />Favoritas · {{ lists.favorites.length }}</button
        ><button @click="emit('browse', 'difficult')">
          <Bookmark :size="16" />Me cuestan · {{ lists.difficult.length }}
        </button>
      </div>
      <h2>Progreso por categoría</h2>
      <p>
        Se cuenta la última respuesta de cada ficha entre las 3.000 más
        recientes. Toca una categoría para repasarla.
      </p>
      <button
        v-for="g in lists.progress"
        class="panel stack text-left"
        @click="emit('browse', g.id)"
      >
        <div class="between">
          <span
            >{{ g.name
            }}<small
              >{{ g.audience }} · {{ g.seen }} vistas de {{ g.total }}</small
            ></span
          ><strong>{{ g.correct }}/{{ g.total }}</strong>
        </div>
        <progress :value="g.correct" :max="g.total" />
      </button>
      <h2>Aciertos por modo</h2>
      <small
        >Incluye preguntas de la ruta y rondas mixtas según el tipo de
        ejercicio.</small
      >
      <div v-for="(label, key) in modes" class="between">
        <b>{{ label }}</b><span
          >{{ study.scores[key]?.correct || 0 }} /
          {{ study.scores[key]?.total || 0 }}</span
        >
      </div>
    </template>
  </div>
</template>
