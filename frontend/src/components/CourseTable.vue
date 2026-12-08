<script setup>
defineProps({ courses: { type: Array, required: true } })
defineEmits(['delete'])
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="visually-hidden">Courses</caption>
      <thead>
        <tr>
          <th scope="col">Class ID</th>
          <th scope="col">Class Name</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td>{{ course.courseId }}</td>
          <td>{{ course.name }}</td>
          <td>
            <button type="button" :aria-label="`Delete ${course.courseId}`" @click="$emit('delete', course)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
