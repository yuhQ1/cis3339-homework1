<script setup>
import { reactive } from 'vue'
import TextField from './TextField.vue'
import { useCoursesStore } from '../stores/courses'
import { useNotificationsStore } from '../stores/notifications'
import { useForm } from '../composables/useForm'
import { validateCourse } from '../utils/validation'

const courses = useCoursesStore()
const notifications = useNotificationsStore()

const form = reactive({ courseId: '', name: '' })

const { errors, formError, submitting, formEl, handleSubmit, clearError } = useForm({
  validate: () => validateCourse(form),
  submit: () => courses.addCourse({ ...form }),
  onSuccess: (course) => {
    notifications.success(`Course ${course.courseId} added.`)
    Object.assign(form, { courseId: '', name: '' })
  },
})
</script>

<template>
  <form ref="formEl" novalidate aria-label="Add a course" @submit.prevent="handleSubmit">
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <TextField v-model="form.courseId" label="Class ID:" required maxlength="20" autocomplete="off" :error="errors.courseId" @input="clearError('courseId')" />
    <TextField v-model="form.name" label="Class Name:" required maxlength="100" autocomplete="off" :error="errors.name" @input="clearError('name')" />
    <button type="submit" :disabled="submitting">Add Course</button>
  </form>
</template>
