<script setup>
import { ref, useId, watch } from 'vue'

// Accessible confirmation dialog built on the native <dialog> element
// (focus is trapped, Esc closes it, and the page behind it is inert).
const open = defineModel('open', { type: Boolean, default: false })
defineProps({
  title: { type: String, required: true },
  confirmLabel: { type: String, default: 'Delete' },
  busy: { type: Boolean, default: false },
})
defineEmits(['confirm'])

const dialog = ref(null)
const titleId = useId()

watch(
  open,
  (isOpen) => {
    const element = dialog.value
    if (!element) return
    if (isOpen && !element.open) element.showModal()
    if (!isOpen && element.open) element.close()
  },
  { flush: 'post' }
)
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="titleId" @close="open = false">
    <h2 :id="titleId">{{ title }}</h2>
    <slot />
    <p>
      <button type="button" :disabled="busy" @click="open = false">Cancel</button>
      <button type="button" :disabled="busy" @click="$emit('confirm')">{{ busy ? 'Working…' : confirmLabel }}</button>
    </p>
  </dialog>
</template>
