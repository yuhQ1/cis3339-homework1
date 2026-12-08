import { ref } from 'vue'
import { defineStore } from 'pinia'
import { studentsApi } from '../api/resources'
import { useNotificationsStore } from './notifications'

// Student list shared by the Students view and its components (search box, table).
export const useStudentsStore = defineStore('students', () => {
  const notifications = useNotificationsStore()

  const students = ref([])
  const query = ref('') // the search text behind the current list
  const loading = ref(false)
  const error = ref('')
  const loaded = ref(false)
  let latestRequest = 0

  async function fetchStudents(search = query.value) {
    const requestId = ++latestRequest // ignore answers that arrive after a newer request was sent
    loading.value = true
    error.value = ''
    try {
      const result = await studentsApi.list(search)
      if (requestId !== latestRequest) return
      students.value = result
      query.value = search
      loaded.value = true
    } catch (e) {
      if (requestId !== latestRequest) return
      error.value = e.message
    } finally {
      if (requestId === latestRequest) loading.value = false
    }
  }

  // Throws ApiError so the form can show field-level messages.
  async function addStudent(student) {
    const created = await studentsApi.create(student)
    await fetchStudents()
    return created
  }

  async function removeStudent(student) {
    try {
      const result = await studentsApi.remove(student._id)
      const count = result.removedEnrollments
      notifications.success(
        count ? `Deleted ${student.name} and ${count} enrollment${count === 1 ? '' : 's'}.` : `Deleted ${student.name}.`
      )
    } catch (e) {
      notifications.error(e.message)
    }
    await fetchStudents()
  }

  return { students, query, loading, error, loaded, fetchStudents, addStudent, removeStudent }
})
