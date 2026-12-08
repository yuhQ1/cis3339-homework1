<script setup>
// Presentational table: receives students as a prop and tells the parent which one to delete.
defineProps({ students: { type: Array, required: true } })
defineEmits(['delete'])
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="visually-hidden">Students</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">ID</th>
          <th scope="col">Phone</th>
          <th scope="col">Zip</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student._id">
          <td>{{ student.name }}</td>
          <td>{{ student.studentId }}</td>
          <td>{{ student.phone }}</td>
          <td>{{ student.zip }}</td>
          <td>
            <button type="button" :aria-label="`Delete ${student.name}`" @click="$emit('delete', student)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
