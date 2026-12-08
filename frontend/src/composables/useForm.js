import { ref, nextTick } from 'vue'
import { ApiError } from '../api/client'

// Shared form behaviour: validate -> submit -> show field errors / a form message -> focus the first problem.
// `validate()` returns an object of { field: message }, `submit()` calls the API.
export function useForm({ validate, submit, onSuccess }) {
  const errors = ref({})
  const formError = ref('')
  const submitting = ref(false)
  const formEl = ref(null) // bind with ref="formEl" on the <form>

  function focusFirstInvalid() {
    nextTick(() => formEl.value?.querySelector('[aria-invalid="true"]')?.focus())
  }

  function clearError(field) {
    if (errors.value[field]) {
      const { [field]: _removed, ...rest } = errors.value
      errors.value = rest
    }
  }

  function resetErrors() {
    errors.value = {}
    formError.value = ''
  }

  async function handleSubmit() {
    formError.value = ''
    errors.value = validate()
    if (Object.keys(errors.value).length) {
      focusFirstInvalid()
      return
    }
    submitting.value = true
    try {
      const result = await submit()
      onSuccess?.(result)
    } catch (e) {
      if (e instanceof ApiError) {
        errors.value = { ...e.details } // for example the duplicate student ID message
        formError.value = e.message
      } else {
        formError.value = 'Something went wrong. Please try again.'
      }
      focusFirstInvalid()
    } finally {
      submitting.value = false
    }
  }

  return { errors, formError, submitting, formEl, handleSubmit, clearError, resetErrors }
}
