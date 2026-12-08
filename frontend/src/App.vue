<script setup>
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import ToastContainer from './components/ToastContainer.vue'

const route = useRoute()
const main = ref(null)

// After navigating, move focus to the page content so keyboard and screen-reader users start there.
let firstNavigation = true
watch(
  () => route.path,
  async () => {
    if (firstNavigation) {
      firstNavigation = false // do not steal focus when the page first loads
      return
    }
    await nextTick()
    main.value?.focus()
  }
)
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" ref="main" tabindex="-1">
    <RouterView />
  </main>
  <ToastContainer />
</template>
