import { ref } from 'vue'
import { defineStore } from 'pinia'
import { coursesApi, enrollmentsApi, studentsApi } from '../api/resources'

// State for the Enrollments view: the dropdown options, the selected course and its roster.
export const useEnrollmentsStore = defineStore('enrollments', () => {
  const studentOptions = ref([])
  const courseOptions = ref([])
  const optionsLoading = ref(false)
  const optionsError = ref('')

  const selectedCourseId = ref('')
  const roster = ref(null) // { course, students } for the selected course
  const rosterLoading = ref(false)
  const rosterError = ref('')
  let latestRoster = 0

  // The dropdowns are filled with data from the backend (never hard-coded).
  async function loadOptions() {
    optionsLoading.value = true
    optionsError.value = ''
    try {
      const [students, courses] = await Promise.all([studentsApi.list(), coursesApi.list()])
      studentOptions.value = students
      courseOptions.value = courses
    } catch (e) {
      optionsError.value = e.message
    } finally {
      optionsLoading.value = false
    }
  }

  function clearRoster() {
    latestRoster++
    selectedCourseId.value = ''
    roster.value = null
    rosterError.value = ''
    rosterLoading.value = false
  }

  async function loadRoster(courseId = selectedCourseId.value) {
    if (!courseId) {
      clearRoster()
      return
    }
    const requestId = ++latestRoster
    selectedCourseId.value = courseId
    rosterLoading.value = true
    rosterError.value = ''
    try {
      const result = await coursesApi.roster(courseId)
      if (requestId !== latestRoster) return
      roster.value = result
    } catch (e) {
      if (requestId !== latestRoster) return
      roster.value = null
      rosterError.value = e.message
    } finally {
      if (requestId === latestRoster) rosterLoading.value = false
    }
  }

  // Throws ApiError (for example 409 when the student is already enrolled).
  async function enroll(studentId, courseId) {
    const enrollment = await enrollmentsApi.create(studentId, courseId)
    if (selectedCourseId.value === courseId) await loadRoster(courseId)
    return enrollment
  }

  return {
    studentOptions, courseOptions, optionsLoading, optionsError,
    selectedCourseId, roster, rosterLoading, rosterError,
    loadOptions, loadRoster, clearRoster, enroll,
  }
})
