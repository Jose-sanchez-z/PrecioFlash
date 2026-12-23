<script setup>
import {
  Plus,
  Search,
  Play,
  Timer,
  ChevronRight,
  Layers,
  Flame,
  Target,
  Shirt,
} from 'lucide-vue-next'
import { computed } from 'vue'
import {
  state,
  settings,
  products,
  today,
  examples,
  stale,
  open,
  go,
} from '../data/store'
import { daily } from '../domain/srs'
import Progress from './Progress.vue'
import { streak } from '../domain/dates'
const done = computed(() => state.value.activity[today.value]?.answered || 0)
const run = computed(() => streak(state.value.activity, today.value))
const count = computed(() => daily(state.value, today.value))
</script>
<template>
  <div class="dashboard">
    <div class="stack">
      <section class="hero">
        <img :src="'./cards.svg'" alt="" />
        <div class="relative">
          <span class="eyebrow"><Layers :size="17" /> SESIÓN DIARIA</span>
          <h1>Repaso de hoy</h1>
          <p>
            <b>{{ count.due.length }}</b>
            {{ count.due.length === 1 ? 'pendiente' : 'pendientes' }} <i />
            <b>{{ count.fresh.length }}</b>
            {{ count.fresh.length === 1 ? 'nueva' : 'nuevas' }}
          </p>
          <button @click="go('Practicar', products.length ? 'daily' : '')">
            <Play :size="17" fill="currentColor" />Empezar repaso
          </button>
        </div>
      </section>
      <div class="pair">
        <section class="panel metric">
          <div class="row"><Target />Meta diaria</div>
          <div class="between">
            <div>
              <h2>
                {{ done }} <span>/ {{ settings.dailyGoal }}</span>
              </h2>
              <small>respuestas</small>
            </div>
            <svg class="goalCircle" aria-hidden="true" viewBox="0 0 44 44">
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--line)"
                stroke-width="5"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--accent)"
                stroke-width="5"
                stroke-linecap="round"
                pathLength="100"
                :stroke-dasharray="
                  Math.min(100, (100 * done) / settings.dailyGoal) + ' 100'
                "
                transform="rotate(-90 22 22)"
              />
            </svg>
          </div>
        </section>
        <section class="panel metric">
          <div class="row"><Flame />Racha actual</div>
          <h2>
            {{ run }} <span>{{ run === 1 ? 'día' : 'días' }}</span>
          </h2>
          <small>{{ run ? '¡Sigue así!' : 'Empieza hoy' }}</small>
        </section>
      </div>
    </div>
    <div class="stack quick">
      <h2>Accesos rápidos</h2>
      <button class="linkrow" @click="go('Guía', 'quick')">
        <em><Search /></em
        ><span
          >Consulta rápida<small
            >Prendas, frases, colores y mis palabras</small
          ></span
        ><ChevronRight />
      </button>
      <button class="linkrow" @click="go('Practicar', 'warm')">
        <em><Timer /></em
        ><span>Antes del turno<small>5 minutos · 10 preguntas</small></span
        ><ChevronRight />
      </button>
      <button class="linkrow" @click="open('Agregar producto')">
        <em><Plus /></em
        ><span>Registrar producto<small>Agrega lo que recuerdas</small></span
        ><ChevronRight />
      </button>
      <button class="linkrow" v-if="!state.products.length" @click="examples">
        <em><Shirt /></em
        ><span
          >Cargar ejemplos<small>Prueba con 8 prendas ficticias</small></span
        ><ChevronRight />
      </button>
      <button v-else class="linkrow" @click="go('Productos')">
        <em><Shirt /></em
        ><span
          >Mis productos<small
            >{{ products.length }} productos activos</small
          ></span
        ><ChevronRight />
      </button>
    </div>
  </div>
  <button v-if="stale" class="linkrow mt-6" @click="go('Ajustes')">
    Han pasado más de 7 días sin respaldo. Guardar una copia<ChevronRight />
  </button>
  <Progress v-if="state.attempts.length" />
</template>
