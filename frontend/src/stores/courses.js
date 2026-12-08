import { ref } from 'vue'
import { defineStore } from 'pinia'
import { coursesApi } from '../api/resources'
import { useNotificationsStore } from './notifications'

// Course list shared by the Courses view and its components.
export const useCoursesStore = defineStore('courses', () => {
  const notifications = useNotificationsStore()

  const courses = ref([])
  const loading = ref(false)
  const error = ref('')
  const loaded = ref(false)

  async function fetchCourses() {
    loading.value = true
    error.value = ''
    try {
      courses.value = await coursesApi.list()
      loaded.value = true
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  // Throws ApiError so the form can show field-level messages.
  async function addCourse(course) {
    const created = await coursesApi.create(course)
    await fetchCourses()
    return created
  }

  async function removeCourse(course) {
    try {
      const result = await coursesApi.remove(course._id)
      const count = result.removedEnrollments
      notifications.success(
        count ? `Deleted ${course.courseId} and ${count} enrollment${count === 1 ? '' : 's'}.` : `Deleted ${course.courseId}.`
      )
    } catch (e) {
      notifications.error(e.message)
    }
    await fetchCourses()
  }

  return { courses, loading, error, loaded, fetchCourses, addCourse, removeCourse }
})
