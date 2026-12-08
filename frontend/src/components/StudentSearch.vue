<script setup>
import { ref } from 'vue'
import TextField from './TextField.vue'
import { useStudentsStore } from '../stores/students'

const students = useStudentsStore()
const term = ref(students.query)

// Searches by name or ID (partial match). An empty search lists every student.
function search() {
  students.fetchStudents(term.value.trim())
}
</script>

<template>
  <form class="inline-form" role="search" aria-label="Search students" @submit.prevent="search">
    <TextField v-model="term" label="Student Name:" type="search" autocomplete="off" />
    <button type="submit">Search</button>
  </form>
</template>
