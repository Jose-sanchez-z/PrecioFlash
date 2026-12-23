<script setup>
import { ref, computed, nextTick, shallowRef, onMounted } from 'vue'
import {
  Info,
  GraduationCap,
  NotebookPen,
  Heart,
  Bookmark,
  Play,
  Check,
  ChevronRight,
  X,
  MessagesSquare,
  Search,
} from 'lucide-vue-next'
import { extraSections } from '../../data/extras'
import { sections } from '../../data/garments'
import { references } from '../../data/guideContent'
import { state, startMode } from '../../data/store'
import { catalog, results } from '../../domain/guide'
import { searchGuide } from '../../domain/guideSearch'
import { picture } from './images'
import Garment from './Garment.vue'
import CustomerQuiz from './CustomerQuiz.vue'
import Credits from './Credits.vue'
import Reference from './Reference.vue'
import StudyHub from './StudyHub.vue'
import StudyRound from './StudyRound.vue'
import Words from './Words.vue'
import { studyLists, findWords } from '../../domain/notebook'
import './guide.css'

const study = ref(false),
  page = ref('modes'),
  config = shallowRef(null),
  word = ref(null),
  search = ref()
const lists = computed(() => studyLists(state.value))
const saved = {
  favorites: {
    name: 'Favoritas',
    intro: 'Marca el corazón en la ficha para volver a verla aquí.',
  },
  difficult: {
    name: 'Las que me cuestan',
    intro:
      'Incluye las fichas que marcas y las que fallaste. Un acierto retira el error, pero conserva tu marca.',
  },
}
const group = computed(() => sections[section.value] || saved[section.value])
const words = computed(() =>
  findWords(state.value.guideStudy.words, text.value),
)
function browse(key) {
  section.value = key
  tab.value = 'catalogo'
  text.value = ''
  study.value = false
  window.scrollTo(0, 0)
}
function run(value) {
  config.value = value
    ? {
        ...value,
        cards: value.category
          ? lists.value[value.category] || catalog(value.category)
          : undefined,
      }
    : null
  window.scrollTo(0, 0)
}
onMounted(() => {
  if (startMode.value === 'quick') search.value.focus()
})

const tabs = {
  catalogo: 'Prendas',
  colores: 'Colores',
  venta: 'Atención',
  diccionario: 'Diccionario',
}
const service = ['atencion', 'ajuste', 'respeto', 'cambios', 'semana']
const tab = ref('catalogo'),
  text = ref(''),
  section = ref('neck'),
  subject = ref('atencion')
const showing = ref(false),
  selected = ref(null),
  quiz = ref(false),
  modal = ref()
const searching = computed(() => !!text.value.trim())
const found = computed(() => searchGuide(text.value, state.value.guideNotes))
const cards = computed(() =>
  searching.value
    ? found.value.cards
    : tab.value === 'catalogo'
      ? lists.value[section.value] || catalog(section.value)
      : [],
)
const topics = computed(() => {
  if (searching.value) return found.value.groups
  if (tab.value === 'catalogo') return []
  const key = tab.value === 'venta' ? subject.value : tab.value
  return [{ key, ...references[key] }]
})
const last = computed(() => results(state.value.guideAttempts))
const hits = computed(
  () => cards.value.filter((g) => last.value.get(g.id)).length,
)
async function detail(g, entry = null) {
  word.value = entry
  showing.value = true
  selected.value = g
  await nextTick()
  modal.value.showModal()
  modal.value.scrollTop = 0
}
function switchQuiz(active) {
  quiz.value = active
  window.scrollTo(0, 0)
}
</script>
<template>
  <StudyRound v-if="config" :config="config" @exit="run(null)" />
  <StudyHub
    v-else-if="study"
    v-model:page="page"
    :section="saved[section] && !lists[section].length ? 'neck' : section"
    :lists="lists"
    @exit="study = false"
    @browse="browse"
    @run="run"
  />
  <CustomerQuiz v-else-if="quiz" :cards="cards" @exit="switchQuiz(false)" />
  <div v-else class="guide stack">
    <div class="between">
      <h1>Guía de prendas</h1>
      <button
        class="icon"
        aria-label="Créditos de la guía"
        @click="detail(null)"
      >
        <Info />
      </button>
    </div>
    <label class="search"
      ><Search :size="20" /><input
        ref="search"
        v-model="text"
        type="search"
        aria-label="Buscar en toda la guía"
        placeholder="Prenda, color o frase del cliente…"
        maxlength="150"
    /></label>
    <div class="pair flags quick-guide">
      <button @click="study = true" class="chosen">
        <GraduationCap :size="20" />Aprender
      </button>
      <button @click="detail(null, { phrase: text })">
        <NotebookPen :size="18" />Palabra nueva
      </button>
    </div>
    <template v-if="!searching">
      <div class="guide-tabs">
        <button
          v-for="(label, key) in tabs"
          :key="key"
          :aria-pressed="tab === key"
          @click="tab = key"
        >
          {{ label }}
        </button>
      </div>
      <template v-if="tab === 'catalogo'">
        <div class="pair flags collections">
          <button
            v-for="(item, k) in saved"
            :class="{ chosen: section === k }"
            @click="section = section === k ? 'neck' : k"
          >
            <component
              :is="k === 'favorites' ? Heart : Bookmark"
              :size="16"
            />{{ k === 'favorites' ? 'Favoritas' : 'Me cuestan' }} ·
            {{ lists[k].length }}
          </button>
          <button
            :class="{ chosen: extraSections[section] }"
            @click="section = extraSections[section] ? 'neck' : 'sport'"
          >
            Extra
          </button>
        </div>
        <select
          v-if="sections[section]"
          v-model="section"
          aria-label="Sección de prendas"
        >
          <option v-for="(group, key) in sections" :value="key" :key="key">
            {{ group.audience }} · {{ group.name }}
          </option>
        </select>
        <button v-else @click="section = 'neck'">
          Ver todas las categorías
        </button>
        <button
          v-if="cards.length"
          class="guide-play primary"
          @click="switchQuiz(true)"
        >
          <MessagesSquare :size="28" /><span
            >Atiende al cliente<small>Escoge entre 4 imágenes</small></span
          ><i><Play :size="17" fill="currentColor" /></i>
        </button>
        <div class="between">
          <h2>{{ group.name }}</h2>
          <small class="hit-count"
            >{{ hits }} de {{ cards.length }} con acierto</small
          >
        </div>
        <p class="intro">{{ group.intro }}</p>
      </template>
      <select
        v-else-if="tab === 'venta'"
        v-model="subject"
        aria-label="Tema de atención"
      >
        <option v-for="key in service" :key="key" :value="key">
          {{ references[key].name }}
        </option>
      </select>
    </template>
    <template v-else>
      <div class="between">
        <b aria-live="polite"
          >{{ found.count + words.length }}
          {{ found.count + words.length === 1 ? 'resultado' : 'resultados' }}</b
        ><button @click="text = ''">Limpiar</button>
      </div>
      <p v-if="!found.count && !words.length">
        Prueba con una palabra más corta, como «buzo», «talla» o «cambio».
      </p>
      <div class="chips" v-if="topics.length && cards.length">
        <a v-for="t in topics" :key="t.key" :href="'#ref-' + t.key">{{
          tabs[t.key] || t.name
        }}</a>
      </div>
    </template>
    <template v-if="words.length && (searching || tab === 'diccionario')">
      <h3>Mis palabras</h3>
      <button
        v-for="w in words"
        :key="w.id"
        class="between text-left"
        @click="detail(null, w)"
      >
        <span
          >{{ w.phrase
          }}<small>{{ w.meaning || 'Pendiente de significado' }}</small></span
        ><ChevronRight :size="17" />
      </button>
    </template>
    <div class="guide-grid" v-if="cards.length">
      <button
        v-for="g in cards"
        :key="g.id"
        class="guide-card"
        @click="detail(g)"
      >
        <img :src="picture(g)" loading="lazy" alt="" />
        <small v-if="g.extra" class="extra-tag">Extra</small>
        <i
          v-if="last.get(g.id)"
          class="guide-tick"
          aria-label="Última respuesta correcta"
          ><Check :size="16"
        /></i>
        <span class="between"
          ><span
            ><small v-if="searching || saved[section] || section === 'jeans'">{{
              g.extra ? sections[g.section].name : g.audience
            }}</small
            >{{ g.name }}</span
          ><ChevronRight :size="16"
        /></span>
      </button>
    </div>
    <Reference
      v-for="topic in topics"
      :key="topic.key"
      :id="'ref-' + topic.key"
      :topic="topic"
    />
    <dialog ref="modal" @click.self="modal.close()" @close="showing = false">
      <article v-if="showing">
        <div class="title between">
          <h2>{{ selected?.name || (word ? 'Mis palabras' : 'Créditos') }}</h2>
          <button class="icon" aria-label="Cerrar" @click="modal.close()">
            <X />
          </button>
        </div>
        <Garment v-if="selected" :card="selected" :key="selected.id" />
        <Words v-else-if="word" :entry="word" /><Credits v-else />
      </article>
    </dialog>
  </div>
</template>
