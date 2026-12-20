<script setup>
import Days from './Days.vue'
import { ref, toRaw } from 'vue'
import { change, settings, open } from '../data/store'
import { native } from '../platform/files'
import {
  allowed,
  exact,
  status,
  permission,
  testNotice,
  exactPermission,
} from '../platform/notifications'
import { uid } from '../domain/products'
const work = ref(structuredClone(settings.value.workSchedule)),
  shift = ref({ ...settings.value.shiftEndPrompt }),
  rows = ref(structuredClone(settings.value.reminders))
async function save() {
  const updates = structuredClone({
    workSchedule: toRaw(work.value),
    reminders: toRaw(rows.value),
    shiftEndPrompt: toRaw(shift.value),
  })
  if (
    await change((s) => Object.assign(s.settings, updates), 'Horario guardado')
  )
    open('')
}
</script>
<template>
  <form class="stack" @submit.prevent="save">
    <h3>Horario laboral</h3>
    <p>
      Marca los días en que empieza el turno. Se omiten los avisos dentro del
      turno, incluso si termina al día siguiente.
    </p>
    <Days v-model:days="work.days" />
    <div class="pair">
      <label>Entrada<input type="time" v-model="work.start" required /></label
      ><label>Salida<input type="time" v-model="work.end" required /></label>
    </div>
    <template v-if="native">
      <p>
        PrecioFlash necesita permiso para mostrar recordatorios de estudio en
        este dispositivo. {{ status }}
      </p>
      <button type="button" v-if="!allowed" @click="permission">
        Permitir notificaciones
      </button>
      <template v-if="!exact"
        ><p>
          Android puede retrasar los avisos. Puedes mantenerlos aproximados o
          permitir alarmas exactas.
        </p>
        <button type="button" @click="exactPermission">
          Configurar alarmas exactas
        </button></template
      >
      <h3>Recordatorios</h3>
      <div class="panel stack" v-for="(r, i) in rows" :key="r.id">
        <label class="between"
          >Activo<input type="checkbox" v-model="r.enabled"
        /></label>
        <input
          aria-label="Etiqueta"
          v-model.trim="r.label"
          maxlength="100"
          required
        /><input type="time" aria-label="Hora" v-model="r.time" required />
        <Days v-model:days="r.days" /><button
          type="button"
          @click="rows.splice(i, 1)"
        >
          Eliminar
        </button>
      </div>
      <button
        type="button"
        @click="
          rows.push({
            label: 'Repaso',
            enabled: true,
            id: uid(),
            days: [0, 1, 2, 3, 4, 5, 6],
            time: '19:30',
          })
        "
      >
        Añadir recordatorio
      </button>
      <label class="between"
        >Fin de turno<input type="checkbox" v-model="shift.enabled" /></label
      ><input
        type="time"
        aria-label="Hora del aviso de fin de turno"
        v-model="shift.time"
        required
      />
      <details>
        <summary>Que me lleguen los avisos</summary>
        <div class="stack">
          <h3>Xiaomi y Redmi</h3>
          <p>
            1. En Ajustes → Aplicaciones → Permisos → Inicio automático, activa
            PrecioFlash.
          </p>
          <p>
            2. En Batería → Ahorro de batería de aplicaciones → PrecioFlash,
            selecciona Sin restricciones.
          </p>
          <p>
            3. Abre Recientes, mantén pulsada PrecioFlash y toca el candado para
            fijarla.
          </p>
          <button type="button" @click="testNotice">
            Enviar notificación de prueba
          </button>
        </div>
      </details>
    </template>
    <button class="primary">Guardar horario</button>
  </form>
</template>
