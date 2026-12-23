<script>
import { pronunciations } from '../../data/pronunciations'
const files = import.meta.glob('../../assets/voice/*.mp3', {
  eager: true,
  import: 'default',
})
let current = null
</script>
<script setup>
import { Volume2, Square } from 'lucide-vue-next'
import { ref, computed, onBeforeUnmount } from 'vue'
const props = defineProps({ word: String })
const src = computed(
  () => files['../../assets/voice/' + pronunciations[props.word] + '.mp3'],
)
const supported =
  typeof Audio !== 'undefined' && new Audio().canPlayType('audio/mpeg')
const playing = ref(false),
  failed = ref(false)
let sound
function stop() {
  sound?.pause()
  playing.value = false
}
function play() {
  if (playing.value) return stop()
  current?.pause()
  failed.value = false
  sound = current = new Audio(src.value)
  playing.value = true
  sound.onpause = sound.onended = () => (playing.value = false)
  sound.play().catch(() => {
    playing.value = false
    failed.value = true
  })
}
onBeforeUnmount(stop)
</script>
<template>
  <button
    v-if="src && supported"
    class="listen"
    :aria-label="(playing ? 'Detener ' : 'Escuchar ') + word"
    @click="play"
  >
    <Square v-if="playing" :size="15" fill="currentColor" /><Volume2
      v-else
      :size="18"
    />
  </button>
  <small v-if="failed" class="bad">No se pudo reproducir el audio local.</small>
</template>
