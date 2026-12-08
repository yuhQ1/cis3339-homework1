<script setup>
// Navigation like the template: "Students | Courses" (plus Enrollments).
// RouterLink adds aria-current="page" to the active link.
const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
]
</script>

<template>
  <nav aria-label="Main navigation">
    <template v-for="(link, index) in links" :key="link.to">
      <span v-if="index > 0" aria-hidden="true"> | </span>
      <RouterLink :to="link.to">{{ link.label }}</RouterLink>
    </template>
  </nav>
</template>
