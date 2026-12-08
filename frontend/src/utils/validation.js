// Client-side checks. They mirror the rules in the backend Mongoose schemas so users get instant
// feedback; the server still validates everything again.
const PHONE_PATTERN = /^[0-9()+\-.\s]+$/
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/
const STUDENT_ID_PATTERN = /^[A-Za-z0-9_-]+$/

export function validateStudent(form) {
  const errors = {}
  const name = form.name.trim()
  const studentId = form.studentId.trim()
  const phone = form.phone.trim()
  const zip = form.zip.trim()
  const phoneDigits = phone.replace(/\D/g, '').length

  if (!name) errors.name = 'Name is required'
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer'

  if (!studentId) errors.studentId = 'Student ID is required'
  else if (studentId.length > 20) errors.studentId = 'Student ID must be 20 characters or fewer'
  else if (!STUDENT_ID_PATTERN.test(studentId)) errors.studentId = 'Use only letters, numbers, dashes and underscores'

  if (!phone) errors.phone = 'Phone number is required'
  else if (!PHONE_PATTERN.test(phone) || phoneDigits < 7 || phoneDigits > 15) errors.phone = 'Enter 7 to 15 digits, for example 555-1234'

  if (!zip) errors.zip = 'ZIP code is required'
  else if (!ZIP_PATTERN.test(zip)) errors.zip = 'Enter a 5-digit ZIP code, for example 77001'

  return errors
}

export function validateCourse(form) {
  const errors = {}
  const courseId = form.courseId.trim()
  const name = form.name.trim()

  if (!courseId) errors.courseId = 'Course ID is required'
  else if (courseId.length > 20) errors.courseId = 'Course ID must be 20 characters or fewer'

  if (!name) errors.name = 'Course name is required'
  else if (name.length > 100) errors.name = 'Course name must be 100 characters or fewer'

  return errors
}

export function validateEnrollment(form) {
  const errors = {}
  if (!form.studentId) errors.studentId = 'Select a student'
  if (!form.courseId) errors.courseId = 'Select a course'
  return errors
}
