<script setup>
import Listen from './Listen.vue'
defineProps({ topic: Object })
</script>
<template>
  <section class="reference stack">
    <div>
      <small
        >Guía ·
        {{
          topic.key === 'diccionario' ? 'págs. 31 y 32' : 'pág. ' + topic.page
        }}</small
      >
      <h2>{{ topic.name }}</h2>
      <p>{{ topic.intro }}</p>
    </div>
    <div v-if="topic.colors" class="swatches">
      <div v-for="c in topic.colors" :key="c.name">
        <div :style="{ background: c.hex }"></div>
        <div class="between">{{ c.name }} <Listen :word="c.name" /></div>
      </div>
    </div>
    <template v-else>
      <small>{{ topic.columns.join(' · ') }}</small>
      <small v-if="topic.key === 'cambios'"
        >Texto de la guía. Antes de ofrecer una solución, confirma la política
        del almacén y la normativa vigente con el encargado.</small
      >
      <div v-for="row in topic.rows" :key="row.name" class="reference-row">
        <div class="between">
          <strong
            >{{
              topic.key === 'semana'
                ? row.name === '6 y 7'
                  ? 'Días '
                  : 'Día '
                : ''
            }}{{ row.name }}</strong
          >
          <Listen v-if="topic.key === 'diccionario'" :word="row.name" />
        </div>
        <p>{{ row.description }}</p>
        <small v-if="topic.key === 'diccionario'">Pág. {{ row.page }}</small>
      </div>
    </template>
  </section>
</template>
