import { createRouter, createWebHistory } from 'vue-router'
import store from '@/store'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/convocation-confirmation/:id',
    name: 'ConfirmationConvocation',
    component: () => import('@/views/ConvocationConfirmation.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/players',
    name: 'Players',
    component: () => import('@/views/Players/PlayerList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/players/create',
    name: 'CreatePlayer',
    component: () => import('@/views/Players/PlayerForm.vue'),
    meta: { requiresAuth: true, requiresPermission: 'create' }
  },
  {
    path: '/players/:id',
    name: 'PlayerDetail',
    component: () => import('@/views/Players/PlayerDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/players/:id/edit',
    name: 'EditPlayer',
    component: () => import('@/views/Players/PlayerForm.vue'),
    meta: { requiresAuth: true, requiresPermission: 'update' }
  },
  {
    path: '/teams',
    name: 'Teams',
    component: () => import('@/views/Teams/TeamList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/teams/create',
    name: 'CreateTeam',
    component: () => import('@/views/Teams/TeamForm.vue'),
    meta: { requiresAuth: true, requiresPermission: 'create' }
  },
  {
    path: '/teams/:id',
    name: 'TeamDetail',
    component: () => import('@/views/Teams/TeamDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/teams/:id/edit',
    name: 'EditTeam',
    component: () => import('@/views/Teams/TeamForm.vue'),
    meta: { requiresAuth: true, requiresPermission: 'update' }
  },
  {
    path: '/documents',
    name: 'Documents',
    component: () => import('@/views/Documents/DocumentList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/documents/expiring',
    name: 'ExpiringDocuments',
    component: () => import('@/views/Documents/ExpiringDocuments.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/documents/calendar',
    name: 'DocumentCalendar',
    component: () => import('@/views/Documents/DocumentCalendar.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/convocations',
    name: 'Convocations',
    component: () => import('@/views/Convocations/ConvocationList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/convocations/create',
    name: 'CreateConvocation',
    component: () => import('@/views/Convocations/ConvocationForm.vue'),
    meta: { requiresAuth: true, requiresPermission: 'create' }
  },
  {
    path: '/convocations/:id',
    name: 'ConvocationDetail',
    component: () => import('@/views/Convocations/ConvocationDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/convocations/:id/edit',
    name: 'EditConvocation',
    component: () => import('@/views/Convocations/ConvocationForm.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('@/views/Reports.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: () => import('@/views/Admin/UserManagement.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/document-types',
    name: 'AdminDocumentTypes',
    component: () => import('@/views/Admin/DocumentTypes.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/categories',
    name: 'AdminCategories',
    component: () => import('@/views/Admin/CategoriesManagement.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/categories/create',
    name: 'AdminCategoryForm',
    component: () => import('@/views/Admin/CategoryForm.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/categories/:id/edit',
    name: 'AdminCategoryFormEdit',
    component: () => import('@/views/Admin/CategoryForm.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  if (!to.meta.requiresAuth) {
    next()
    return
  }

  let isAuthenticated = store.getters['auth/isAuthenticated']
  const user = store.getters['auth/user']
  const permissions = user?.permissions || {}

  if (!isAuthenticated) {
    try {
      await store.dispatch('auth/verifyToken')
    } catch (err) {
      console.log(err)
    }
    isAuthenticated = store.getters['auth/isAuthenticated']
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
    return
  }

  if (to.meta.requiresAdmin && !permissions.all) {
    next('/dashboard')
    return
  }

  if (to.meta.requiresPermission && !permissions[to.meta.requiresPermission] && !permissions.all) {
    next('/dashboard')
    return
  }

  next()
})

// Scroll al top después de cada navegación
router.afterEach((to, from) => {
  // Usar setTimeout para asegurar que el scroll ocurra después de la renderización
  setTimeout(() => {
    window.scrollTo(0, 0)
  }, 100)
})

export default router
