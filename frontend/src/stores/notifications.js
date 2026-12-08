import { ref } from 'vue'
import { defineStore } from 'pinia'

// Shared by every view: success and error messages ("toasts") shown in the corner of the screen.
export const useNotificationsStore = defineStore('notifications', () => {
  const toasts = ref([])
  let nextId = 1

  function dismiss(id) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  const MAX_VISIBLE = 3 // keep the screen readable when several actions happen quickly

  function push(type, message, timeout) {
    const id = nextId++
    toasts.value.push({ id, type, message })
    if (toasts.value.length > MAX_VISIBLE) toasts.value.splice(0, toasts.value.length - MAX_VISIBLE)
    setTimeout(() => dismiss(id), timeout)
  }

  const success = (message) => push('success', message, 5000)
  const error = (message) => push('error', message, 9000)

  return { toasts, success, error, dismiss }
})
