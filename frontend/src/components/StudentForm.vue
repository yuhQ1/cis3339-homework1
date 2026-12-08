<script setup>
import { reactive } from 'vue'
import TextField from './TextField.vue'
import { useStudentsStore } from '../stores/students'
import { useNotificationsStore } from '../stores/notifications'
import { useForm } from '../composables/useForm'
import { validateStudent } from '../utils/validation'

const students = useStudentsStore()
const notifications = useNotificationsStore()

const form = reactive({ name: '', studentId: '', phone: '', zip: '' })

const { errors, formError, submitting, formEl, handleSubmit, clearError } = useForm({
  validate: () => validateStudent(form),
  submit: () => students.addStudent({ ...form }),
  onSuccess: (student) => {
    notifications.success(`Student ${student.name} added.`)
    Object.assign(form, { name: '', studentId: '', phone: '', zip: '' })
  },
})
</script>

<template>
  <form ref="formEl" novalidate aria-label="Add a student" @submit.prevent="handleSubmit">
    <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
    <TextField v-model="form.name" label="Name:" required autocomplete="name" maxlength="100" :error="errors.name" @input="clearError('name')" />
    <TextField v-model="form.studentId" label="ID:" required maxlength="20" autocomplete="off" :error="errors.studentId" @input="clearError('studentId')" />
    <TextField v-model="form.phone" label="Phone:" type="tel" required autocomplete="tel" :error="errors.phone" @input="clearError('phone')" />
    <TextField v-model="form.zip" label="Zip:" required inputmode="numeric" autocomplete="postal-code" maxlength="10" :error="errors.zip" @input="clearError('zip')" />
    <button type="submit" :disabled="submitting">Add Student</button>
  </form>
</template>
