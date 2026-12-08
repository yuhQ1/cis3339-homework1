<script setup>
import { onMounted, ref } from 'vue'
import StudentForm from '../components/StudentForm.vue'
import StudentSearch from '../components/StudentSearch.vue'
import StudentTable from '../components/StudentTable.vue'
import StateMessage from '../components/StateMessage.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useStudentsStore } from '../stores/students'

const students = useStudentsStore()

const pendingDelete = ref(null)
const dialogOpen = ref(false)
const deleting = ref(false)

onMounted(() => students.fetchStudents(students.query))

function askToDelete(student) {
  pendingDelete.value = student
  dialogOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  await students.removeStudent(pendingDelete.value)
  deleting.value = false
  dialogOpen.value = false
  pendingDelete.value = null
}
</script>

<template>
  <h1>Search for a Student</h1>
  <StudentSearch />

  <h1>Add a Student</h1>
  <StudentForm />

  <h2>Result:</h2>
  <StateMessage v-if="students.loading && !students.loaded" kind="loading">Loading students…</StateMessage>
  <StateMessage v-else-if="students.error" kind="error" @retry="students.fetchStudents()">{{ students.error }}</StateMessage>
  <StateMessage v-else-if="students.loaded && !students.students.length" kind="empty">
    {{ students.query ? `No students match “${students.query}”.` : 'No students yet. Add the first one with the form above.' }}
  </StateMessage>
  <div v-else :aria-busy="students.loading">
    <StudentTable :students="students.students" @delete="askToDelete" />
  </div>

  <ConfirmDialog v-model:open="dialogOpen" title="Delete student?" confirm-label="Delete" :busy="deleting" @confirm="confirmDelete">
    <p>
      Delete student {{ pendingDelete?.name }} (ID {{ pendingDelete?.studentId }})?
      Their course enrollments will be removed too.
    </p>
  </ConfirmDialog>
</template>
