import { http } from './client'

export const studentsApi = {
  list: (search = '') => http.get(search ? `/students?search=${encodeURIComponent(search)}` : '/students'),
  create: (student) => http.post('/students', student),
  remove: (id) => http.delete(`/students/${id}`),
}

export const coursesApi = {
  list: () => http.get('/courses'),
  create: (course) => http.post('/courses', course),
  remove: (id) => http.delete(`/courses/${id}`),
  roster: (id) => http.get(`/courses/${id}/students`),
}

export const enrollmentsApi = {
  create: (studentId, courseId) => http.post('/enrollments', { studentId, courseId }),
}
