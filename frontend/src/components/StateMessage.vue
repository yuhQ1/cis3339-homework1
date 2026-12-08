<script setup>
// One component for the three "no data to show" situations: loading, empty and error.
defineProps({
  kind: { type: String, required: true, validator: (value) => ['loading', 'empty', 'error'].includes(value) },
})
defineEmits(['retry'])
</script>

<template>
  <p
    class="state"
    :class="`state--${kind}`"
    :role="kind === 'error' ? 'alert' : 'status'"
    :aria-live="kind === 'error' ? undefined : 'polite'"
  >
    <slot />
    <button v-if="kind === 'error'" type="button" @click="$emit('retry')">Try again</button>
  </p>
</template>
