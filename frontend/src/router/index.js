import { createRouter, createWebHistory } from 'vue-router'

// History mode gives clean URLs (/students). The Express server returns index.html for these paths,
// so refreshing a routed page in the production build does not return a 404.
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/students' },
    { path: '/students', name: 'students', component: () => import('../views/StudentsView.vue'), meta: { title: 'Students' } },
    { path: '/courses', name: 'courses', component: () => import('../views/CoursesView.vue'), meta: { title: 'Courses' } },
    { path: '/enrollments', name: 'enrollments', component: () => import('../views/EnrollmentsView.vue'), meta: { title: 'Enrollments' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue'), meta: { title: 'Page not found' } },
  ],
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Student Management'} · Student Management`
})

export default router
