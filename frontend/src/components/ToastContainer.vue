<script setup>
import { useNotificationsStore } from '../stores/notifications'

const notifications = useNotificationsStore()
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <div
      v-for="toast in notifications.toasts"
      :key="toast.id"
      class="toast"
      :class="`toast--${toast.type}`"
      :role="toast.type === 'error' ? 'alert' : 'status'"
    >
      <span class="toast__message">{{ toast.message }}</span>
      <button type="button" class="toast__close" aria-label="Dismiss message" @click="notifications.dismiss(toast.id)">×</button>
    </div>
  </div>
</template>
