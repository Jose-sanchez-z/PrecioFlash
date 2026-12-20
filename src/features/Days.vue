<script setup>
defineProps({ days: Array })
defineEmits(['update:days'])
</script>
<template>
  <div class="chips">
    <button
      type="button"
      v-for="(label, i) in ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá']"
      :aria-pressed="days.includes(i)"
      :class="{ chosen: days.includes(i) }"
      @click="
        $emit(
          'update:days',
          days.includes(i) ? days.filter((d) => d !== i) : [...days, i],
        )
      "
    >
      {{ label }}
    </button>
  </div>
</template>
