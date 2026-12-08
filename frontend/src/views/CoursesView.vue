<script setup>
import { onMounted, ref } from 'vue'
import CourseForm from '../components/CourseForm.vue'
import CourseTable from '../components/CourseTable.vue'
import StateMessage from '../components/StateMessage.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useCoursesStore } from '../stores/courses'

const courses = useCoursesStore()

const pendingDelete = ref(null)
const dialogOpen = ref(false)
const deleting = ref(false)

onMounted(() => courses.fetchCourses())

function askToDelete(course) {
  pendingDelete.value = course
  dialogOpen.value = true
}

async function confirmDelete() {
  deleting.value = true
  await courses.removeCourse(pendingDelete.value)
  deleting.value = false
  dialogOpen.value = false
  pendingDelete.value = null
}
</script>

<template>
  <h1>Add a Course</h1>
  <CourseForm />

  <h1>Courses List</h1>
  <p><button type="button" :disabled="courses.loading" @click="courses.fetchCourses()">List Courses</button></p>
  <StateMessage v-if="courses.loading && !courses.loaded" kind="loading">Loading courses…</StateMessage>
  <StateMessage v-else-if="courses.error" kind="error" @retry="courses.fetchCourses()">{{ courses.error }}</StateMessage>
  <StateMessage v-else-if="courses.loaded && !courses.courses.length" kind="empty">No courses yet. Add the first one with the form above.</StateMessage>
  <div v-else :aria-busy="courses.loading">
    <CourseTable :courses="courses.courses" @delete="askToDelete" />
  </div>

  <ConfirmDialog v-model:open="dialogOpen" title="Delete course?" confirm-label="Delete" :busy="deleting" @confirm="confirmDelete">
    <p>
      Delete course {{ pendingDelete?.courseId }} ({{ pendingDelete?.name }})?
      <template v-if="pendingDelete?.enrolledCount">
        Its {{ pendingDelete.enrolledCount }} enrollment{{ pendingDelete.enrolledCount === 1 ? '' : 's' }} will be removed too.
      </template>
    </p>
  </ConfirmDialog>
</template>
