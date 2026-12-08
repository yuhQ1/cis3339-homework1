<script setup>
import { computed, useId } from 'vue'

// Label + <select> + error message. Put the <option> elements in the default slot.
defineOptions({ inheritAttrs: false })
const props = defineProps({
  label: { type: String, required: true },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
})
const model = defineModel({ type: String, default: '' })

const id = useId()
const errorId = `${id}-error`
const describedBy = computed(() => (props.error ? errorId : undefined))
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <select
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-required="required ? 'true' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
    >
      <slot />
    </select>
    <span v-if="error" :id="errorId" class="field__error">{{ error }}</span>
  </div>
</template>
