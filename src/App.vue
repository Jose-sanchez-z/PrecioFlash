<script setup>
import Reminders from './features/Reminders.vue'
import Documents from './features/Documents.vue'
import Promotions from './features/Promotions.vue'
import { watchEffect, watch, ref, nextTick } from 'vue'
import {
  BookOpen,
  House,
  Shirt,
  Layers,
  Settings,
  Plus,
  X,
  Sun,
  Moon,
} from 'lucide-vue-next'
import Practice from './features/Practice.vue'
import Preferences from './features/Preferences.vue'
import {
  startMode,
  tab,
  sheet,
  settings,
  change,
  open,
  go,
  toast,
  undo,
  fatal,
  today,
} from './data/store'
import Editor from './features/Editor.vue'
import Products from './features/Products.vue'
import Guide from './features/guide/Guide.vue'
import Home from './features/Home.vue'
const tabs = {
  Hoy: House,
  Productos: Shirt,
  Guía: BookOpen,
  Practicar: Layers,
  Ajustes: Settings,
}
const dialog = ref()
const guideKey = ref(0)
function navigate(name) {
  if (name === 'Guía' && tab.value === 'Guía') guideKey.value++
  go(name)
}
watchEffect(
  () => (document.documentElement.dataset.theme = settings.value.theme),
)
function theme() {
  change(
    (s) => (s.settings.theme = s.settings.theme === 'dark' ? 'light' : 'dark'),
  )
}
watch(sheet, async (value) => {
  await nextTick()
  if (value) {
    dialog.value.showModal()
    dialog.value.scrollTop = 0
  } else dialog.value.close()
})
</script>
<template>
  <div v-if="fatal" role="alert">{{ fatal }}</div>
  <template v-else>
    <header>
      <div class="brand">
        <img src="/flash.svg" alt="" />Precio<span>Flash</span>
      </div>
      <button class="icon" aria-label="Cambiar tema" @click="theme">
        <Sun v-if="settings.theme === 'dark'" /><Moon v-else />
      </button>
    </header>
    <main>
      <template v-if="tab === 'Hoy'"
        ><div class="between heading">
          <h1>Hoy</h1>
          <p>
            {{
              new Date(today + 'T12:00').toLocaleDateString('es-CO', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })
            }}
          </p>
        </div>
        <Home
      /></template>
      <Products v-if="tab === 'Productos'" root />
      <Preferences v-if="tab === 'Ajustes'" />
      <Guide :key="guideKey" v-if="tab === 'Guía'" />
      <Practice v-if="tab === 'Practicar'" :start="startMode" />
    </main>
    <button
      class="fab"
      v-if="['Hoy', 'Productos'].includes(tab)"
      aria-label="Agregar producto"
      @click="open('Agregar producto')"
    >
      <Plus :size="30" />
    </button>
    <nav>
      <div>
        <button
          v-for="(icon, name) in tabs"
          :class="{ active: tab === name }"
          @click="navigate(name)"
        >
          <component :is="icon" />{{ name }}
        </button>
      </div>
    </nav>
    <dialog ref="dialog" @cancel.prevent="open('')" @click.self="open('')">
      <article v-if="sheet" :key="sheet">
        <div class="between title">
          <h2>{{ sheet }}</h2>
          <button aria-label="Cerrar" class="icon" @click="open('')">
            <X />
          </button>
        </div>
        <Editor
          v-if="['Agregar producto', 'Editar producto'].includes(sheet)"
        /><Documents v-else-if="sheet === 'Estudiar en PDF'" /><Reminders
          v-else-if="sheet.startsWith('Horario laboral')"
        /><Promotions v-else-if="sheet === 'Promociones'" /><Products v-else />
        <div class="toast" role="status" v-if="toast">
          {{ toast }}<button v-if="undo" @click="undo">Deshacer</button>
        </div>
      </article>
    </dialog>
    <div class="toast" role="status" v-if="toast && !sheet">
      {{ toast }}<button v-if="undo" @click="undo">Deshacer</button>
    </div>
  </template>
</template>
