import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth.js'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomePage.vue'),
    meta: { title: 'Home' },
  },
  {
    path: '/internships',
    name: 'internships',
    component: () => import('../views/InternshipsPage.vue'),
    meta: { title: 'Internships' },
  },
  {
    path: '/internships/:id',
    name: 'internship',
    component: () => import('../views/InternshipDetailsPage.vue'),
    meta: { title: 'Internship' },
  },
  {
    path: '/companies/:id',
    name: 'company',
    component: () => import('../views/CompanyPage.vue'),
    meta: { title: 'Company' },
  },

  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginPage.vue'),
    meta: { title: 'Login', guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterPage.vue'),
    meta: { title: 'Register', guestOnly: true },
  },

  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfilePage.vue'),
    meta: { title: 'Profile', requiresAuth: true, roles: ['STUDENT', 'EMPLOYER'] },
  },
  {
    path: '/student/applications',
    name: 'student-applications',
    component: () => import('../views/StudentApplicationsPage.vue'),
    meta: { title: 'My applications', requiresAuth: true, roles: ['STUDENT'] },
  },
  {
    path: '/student/favorites',
    name: 'student-favorites',
    component: () => import('../views/StudentFavoritesPage.vue'),
    meta: { title: 'Favorites', requiresAuth: true, roles: ['STUDENT'] },
  },
  {
    path: '/employer/internships',
    name: 'employer-internships',
    component: () => import('../views/EmployerInternshipsPage.vue'),
    meta: { title: 'My internships', requiresAuth: true, roles: ['EMPLOYER'] },
  },
  {
    path: '/employer/internships/new',
    name: 'employer-internship-new',
    component: () => import('../views/EmployerInternshipFormPage.vue'),
    meta: { title: 'New internship', requiresAuth: true, roles: ['EMPLOYER'] },
  },
  {
    path: '/employer/internships/:id/edit',
    name: 'employer-internship-edit',
    component: () => import('../views/EmployerInternshipFormPage.vue'),
    meta: { title: 'Edit internship', requiresAuth: true, roles: ['EMPLOYER'] },
  },
  {
    path: '/employer/internships/:id/applicants',
    name: 'employer-applicants',
    component: () => import('../views/EmployerApplicantsPage.vue'),
    meta: { title: 'Applicants', requiresAuth: true, roles: ['EMPLOYER'] },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminPage.vue'),
    meta: { title: 'Admin', requiresAuth: true, roles: ['ADMIN'] },
  },

  {
    path: '/forbidden',
    name: 'forbidden',
    component: () => import('../views/ForbiddenPage.vue'),
    meta: { title: 'Forbidden' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundPage.vue'),
    meta: { title: 'Not found' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (auth.token && !auth.user) {
    try {
      await auth.fetchMe()
    } catch (e) {
      if (e.status === 401) auth.logout()
    }
  }

  if (to.meta.requiresAuth && !auth.isAuth) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isAuth) {
    return auth.homeRoute
  }
  const roleUnknown = auth.isAuth && !auth.user
  if (to.meta.roles && !roleUnknown && !to.meta.roles.includes(auth.role)) {
    return { name: 'forbidden' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ?? 'Home'
})

export default router
