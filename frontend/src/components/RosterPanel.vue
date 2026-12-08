<script setup>
import { ref } from 'vue'
import SelectField from './SelectField.vue'
import StateMessage from './StateMessage.vue'
import { useEnrollmentsStore } from '../stores/enrollments'

const enrollments = useEnrollmentsStore()
const courseId = ref(enrollments.selectedCourseId)
const selectError = ref('')

// "List Students" loads the roster of the selected course from the backend.
function listStudents() {
  if (!courseId.value) {
    selectError.value = 'Select a course'
    return
  }
  selectError.value = ''
  enrollments.loadRoster(courseId.value)
}
</script>

<template>
  <form class="inline-form" aria-label="List the students in a course" @submit.prevent="listStudents">
    <SelectField v-model="courseId" label="Select Course:" :error="selectError" @change="selectError = ''">
      <option value="">-- Select Course --</option>
      <option v-for="course in enrollments.courseOptions" :key="course._id" :value="course._id">
        {{ course.name }} ({{ course.courseId }})
      </option>
    </SelectField>
    <button type="submit" :disabled="enrollments.rosterLoading">List Students</button>
  </form>

  <div class="roster" :aria-busy="enrollments.rosterLoading">
    <StateMessage v-if="enrollments.rosterLoading && !enrollments.roster" kind="loading">Loading students…</StateMessage>
    <StateMessage v-else-if="enrollments.rosterError" kind="error" @retry="enrollments.loadRoster()">
      {{ enrollments.rosterError }}
    </StateMessage>
    <div class="table-wrap">
      <table>
        <caption class="visually-hidden">Students in the selected course</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">ID</th>
            <th scope="col">Phone</th>
            <th scope="col">Zip</th>
          </tr>
        </thead>
        <tbody v-if="enrollments.roster">
          <tr v-for="student in enrollments.roster.students" :key="student._id">
            <td>{{ student.name }}</td>
            <td>{{ student.studentId }}</td>
            <td>{{ student.phone }}</td>
            <td>{{ student.zip }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <StateMessage v-if="enrollments.roster && !enrollments.roster.students.length" kind="empty">
      No students are enrolled in {{ enrollments.roster.course.courseId }} yet.
    </StateMessage>
  </div>
</template>
