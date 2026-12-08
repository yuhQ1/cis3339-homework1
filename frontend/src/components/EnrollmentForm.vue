<script setup>
import { reactive } from 'vue'
import SelectField from './SelectField.vue'
import { useEnrollmentsStore } from '../stores/enrollments'
import { useNotificationsStore } from '../stores/notifications'
import { useForm } from '../composables/useForm'
import { validateEnrollment } from '../utils/validation'

const enrollments = useEnrollmentsStore()
const notifications = useNotificationsStore()

const form = reactive({ studentId: '', courseId: '' })

const { errors, formError, submitting, formEl, handleSubmit, clearError } = useForm({
  validate: () => validateEnrollment(form),
  submit: () => enrollments.enroll(form.studentId, form.courseId),
  onSuccess: (enrollment) => {
    notifications.success(`${enrollment.student.name} is now enrolled in ${enrollment.course.courseId}.`)
    form.studentId = '' // keep the course selected so several students can be enrolled in a row
  },
})
</script>

<template>
  <form ref="formEl" novalidate aria-label="Enroll a student" @submit.prevent="handleSubmit">
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <SelectField v-model="form.studentId" label="Select Student:" required :error="errors.studentId" @change="clearError('studentId')">
      <option value="">-- Select Student --</option>
      <option v-for="student in enrollments.studentOptions" :key="student._id" :value="student._id">
        {{ student.name }} ({{ student.studentId }})
      </option>
    </SelectField>
    <SelectField v-model="form.courseId" label="Select Course:" required :error="errors.courseId" @change="clearError('courseId')">
      <option value="">-- Select Course --</option>
      <option v-for="course in enrollments.courseOptions" :key="course._id" :value="course._id">
        {{ course.name }} ({{ course.courseId }})
      </option>
    </SelectField>
    <button type="submit" :disabled="submitting">Enroll Student</button>
  </form>
</template>
