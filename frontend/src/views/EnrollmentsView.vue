<script setup>
import { onMounted } from 'vue'
import EnrollmentForm from '../components/EnrollmentForm.vue'
import RosterPanel from '../components/RosterPanel.vue'
import StateMessage from '../components/StateMessage.vue'
import { useEnrollmentsStore } from '../stores/enrollments'

const enrollments = useEnrollmentsStore()

// Start from a clean selection and fill the dropdowns with the current students and courses.
onMounted(() => {
  enrollments.clearRoster()
  enrollments.loadOptions()
})
</script>

<template>
  <h1>Enroll Student in Course</h1>
  <StateMessage v-if="enrollments.optionsLoading && !enrollments.courseOptions.length" kind="loading">Loading students and courses…</StateMessage>
  <StateMessage v-else-if="enrollments.optionsError" kind="error" @retry="enrollments.loadOptions()">{{ enrollments.optionsError }}</StateMessage>
  <StateMessage v-else-if="!enrollments.studentOptions.length || !enrollments.courseOptions.length" kind="empty">
    Add at least one <RouterLink to="/students">student</RouterLink> and one <RouterLink to="/courses">course</RouterLink> before enrolling.
  </StateMessage>
  <EnrollmentForm v-else />

  <h1>Students in Course</h1>
  <RosterPanel />
</template>
