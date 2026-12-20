<script setup>
import { computed } from 'vue'
import { products, state, cats, today, open } from '../data/store'
import { plus } from '../domain/dates'
import { stats } from '../domain/stats'
const report = computed(() => stats(state.value, products.value))
const groups = computed(() =>
  cats.value.map((name) => ({
    name,
    ...stats(
      state.value,
      products.value.filter((p) => p.category === name),
    ),
  })),
)
const week = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const key = plus(today.value, i - 6)
    return {
      day: new Date(key + 'T12:00').toLocaleDateString('es-CO', {
        weekday: 'short',
      }),
      count: state.value.activity[key]?.answered || 0,
    }
  }),
)
const height = (n) => (80 * n) / Math.max(1, ...week.value.map((v) => v.count))
</script>
<template>
  <div class="dashboard mt-6">
    <section class="panel stack">
      <h2>Progreso</h2>
      <div class="between">
        <div>
          <h2>{{ report.mastered }} %</h2>
          <small>Dominado</small>
        </div>
        <div>
          <h2>{{ report.accuracy }} %</h2>
          <small>Precisión</small>
        </div>
        <div>
          <h2>{{ report.seconds }} s</h2>
          <small>Promedio</small>
        </div>
      </div>
      <h3>Respuestas en 7 días</h3>
      <svg
        viewBox="0 0 308 140"
        role="img"
        aria-label="Respuestas de la última semana"
      >
        <g
          v-for="({ day, count }, i) in week"
          :transform="'translate(' + (22 + i * 44) + ',0)'"
          fill="currentColor"
          font-size="12"
          text-anchor="middle"
        >
          <rect
            x="-12"
            :y="108 - height(count)"
            width="24"
            :height="height(count) + 2"
            rx="5"
            fill="var(--accent)"
          />
          <text :y="100 - height(count)">{{ count }}</text>
          <text y="132">{{ day }}</text>
        </g>
      </svg>
      <template v-if="groups.length"
        ><h3>Por categoría</h3>
        <div v-for="g in groups">
          <b>{{ g.name }}</b
          ><small
            >{{ g.mastered }} % dominado · {{ g.accuracy }} % de
            precisión</small
          >
        </div></template
      >
    </section>
    <section class="panel stack">
      <h2>Los 10 más difíciles</h2>
      <p v-if="!report.hardest.length">Aún no hay errores registrados.</p>
      <button
        class="between"
        v-for="q in report.hardest"
        @click="open('Detalle', q.p.id)"
      >
        {{ q.p.name
        }}<small>{{ q.count }} {{ q.count === 1 ? 'fallo' : 'fallos' }}</small>
      </button>
    </section>
  </div>
</template>
