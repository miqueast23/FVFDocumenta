<template>
  <aside
    class="sidebar top-0 md:!top-[77px]" style="z-index: 10;"
    :class="{
      'sidebar-collapsed': collapsed && !isMobile,
      'sidebar-mobile-open': mobileOpen && isMobile,
      'sidebar-mobile-closed': !mobileOpen && isMobile
    }"
  >
    <!-- Header del sidebar (solo visible cuando está colapsado o en móvil) -->
    <div class="sidebar-header" v-if="collapsed || isMobile">
      <div class="sidebar-brand">
        <el-icon class="brand-icon"><Trophy /></el-icon>
        <span class="brand-text" v-if="!collapsed || isMobile">
          {{ env.VITE_APP_NAME || 'Sistema' }}
        </span>
      </div>
      <button
        v-if="isMobile"
        @click="$emit('close-mobile')"
        class="close-button"
      >
        <el-icon><Close /></el-icon>
      </button>
    </div>

    <nav class="nav-container">
      <!-- Dashboard -->
      <router-link
        to="/dashboard"
        class="nav-item"
        :class="{ 'nav-item-active': $route.path === '/dashboard' }"
        :title="collapsed && !isMobile ? 'Inicio' : ''"
        @click="$emit('close-mobile')"
      >
        <el-icon class="nav-icon"><Odometer /></el-icon>
        <span class="nav-text" v-if="!collapsed || isMobile">Inicio</span>
      </router-link>

      <!-- Grupos de navegación -->
      <div class="nav-group" v-for="group in navGroups" :key="group.title">
        <div
          class="nav-group-title"
          @click="toggleGroup(group.title)"
          :title="collapsed && !isMobile ? group.title : ''"
        >
          <el-icon class="group-icon"><component :is="group.icon" /></el-icon>
          <span class="group-text" v-if="!collapsed || isMobile">{{ group.title }}</span>
          <el-icon
            class="group-arrow"
            :class="{ 'rotate-180': isGroupOpen(group.title) }"
            v-if="!collapsed || isMobile"
          >
            <ArrowDown />
          </el-icon>
        </div>

        <!-- Tooltip para modo colapsado -->
        <div
          v-if="collapsed && !isMobile"
          class="group-tooltip"
          :class="{ 'tooltip-visible': hoveredGroup === group.title }"
          @mouseenter="hoveredGroup = group.title"
          @mouseleave="hoveredGroup = null"
        >
          <div class="tooltip-content">
            <div class="tooltip-title">{{ group.title }}</div>
            <div class="tooltip-items">
              <router-link
                v-for="item in group.items"
                :key="item.path"
                :to="item.path"
                class="tooltip-item"
                :class="{ 'tooltip-item-active': $route.path === item.path }"
                @click="$emit('close-mobile')"
              >
                {{ item.label }}
              </router-link>
            </div>
          </div>
        </div>

        <!-- Items del grupo -->
        <transition
          @enter="enterTransition"
          @after-enter="afterEnterTransition"
          @leave="leaveTransition"
          :css="false"
        >
          <div
            class="nav-group-items-wrapper"
            v-if="isGroupOpen(group.title) && (!collapsed || isMobile)"
            ref="groupWrapper"
          >
            <div class="nav-group-items" :ref="el => setGroupContentRef(el, group.title)">
              <router-link
                v-for="item in group.items"
                :key="item.path"
                :to="item.path"
                class="nav-subitem"
                :class="{ 'nav-subitem-active': $route.path === item.path }"
                @click="$emit('close-mobile')"
              >
                <span class="subitem-bullet"></span>
                <span>{{ item.label }}</span>
              </router-link>
            </div>
          </div>
        </transition>
      </div>

      <!-- Reportes -->
      <router-link
        v-if="canRead"
        to="/reports"
        class="nav-item"
        :class="{ 'nav-item-active': $route.path === '/reports' }"
        :title="collapsed && !isMobile ? 'Reportes' : ''"
        @click="$emit('close-mobile')"
      >
        <el-icon class="nav-icon"><DataAnalysis /></el-icon>
        <span class="nav-text" v-if="!collapsed || isMobile">Reportes</span>
      </router-link>
    </nav>
  </aside>
</template>

<script>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useStore } from 'vuex'
import {
  ArrowDown,
  User,
  UserFilled,
  Document,
  Message,
  Setting,
  Close,
  Trophy,
  Odometer,
  DataAnalysis
} from '@element-plus/icons-vue'

export default {
  name: 'Sidebar',
  components: {
    ArrowDown,
    Close,
    Trophy,
    Odometer,
    DataAnalysis,
    User,
    UserFilled,
    Document,
    Message,
    Setting
  },
  props: {
    collapsed: {
      type: Boolean,
      default: false
    },
    mobileOpen: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close-mobile'],
  setup (props) {
    const store = useStore()
    const openGroups = ref([])
    const hoveredGroup = ref(null)
    const isMobile = ref(false)
    const groupContentRefs = ref({})
    const groupWrapper = ref(null)

    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})

    const isAdmin = computed(() => permissions.value.all === true)
    const canCreate = computed(() => permissions.value.create === true || isAdmin.value)
    const canRead = computed(() => permissions.value.read === true || isAdmin.value)

    const navGroups = computed(() => {
      const groups = [
        {
          title: 'Jugadores',
          icon: 'User',
          items: [
            { path: '/players', label: 'Lista de Jugadores' },
            ...(canCreate.value ? [{ path: '/players/create', label: 'Agregar Jugador' }] : [])
          ]
        },
        {
          title: 'Directorio',
          icon: 'UserFilled',
          items: [
            { path: '/teams', label: 'Lista de Equipos' },
            ...(canCreate.value ? [{ path: '/teams/create', label: 'Crear Equipo' }] : [])
          ]
        },
        {
          title: 'Documentos',
          icon: 'Document',
          items: [
            { path: '/documents', label: 'Gestión de Documentos' },
            { path: '/documents/expiring', label: 'Próximos a Vencer' },
            { path: '/documents/calendar', label: 'Calendario' }
          ]
        },
        {
          title: 'Convocatorias',
          icon: 'Message',
          items: [
            { path: '/convocations', label: 'Lista de Convocatorias' },
            ...(canCreate.value ? [{ path: '/convocations/create', label: 'Nueva Convocatoria' }] : [])
          ]
        }
      ]

      if (isAdmin.value) {
        groups.push({
          title: 'Administración',
          icon: 'Setting',
          items: [
            { path: '/admin/users', label: 'Usuarios' },
            { path: '/admin/document-types', label: 'Tipos de Documentos' },
            { path: '/admin/categories', label: 'Categorías de Equipos' }
          ]
        })
      }

      return groups
    })

    const checkMobile = () => {
      isMobile.value = window.innerWidth < 1024
    }

    const isGroupOpen = (title) => {
      return openGroups.value.includes(title)
    }

    const setGroupContentRef = (el, title) => {
      if (el) {
        groupContentRefs.value[title] = el
      }
    }

    const toggleGroup = async (title) => {
      if (props.collapsed && !isMobile.value) return

      if (isGroupOpen(title)) {
        // Cerrar el grupo actual
        openGroups.value = openGroups.value.filter(group => group !== title)
      } else {
        // Cerrar todos los demás grupos y abrir el actual
        openGroups.value = [title]
        await nextTick()
        // Asegurarse de que el grupo está visible en el scroll
        scrollToGroupIfNeeded(title)
      }
    }

    const scrollToGroupIfNeeded = (title) => {
      nextTick(() => {
        const wrapper = groupWrapper.value
        if (wrapper && wrapper.$el) {
          const groupEl = wrapper.$el
          const sidebar = groupEl.closest('.sidebar')
          const sidebarRect = sidebar.getBoundingClientRect()
          const groupRect = groupEl.getBoundingClientRect()

          // Verificar si el grupo está fuera de la vista
          if (groupRect.bottom > sidebarRect.bottom) {
            groupEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          }
        }
      })
    }

    // Animaciones para la transición
    const enterTransition = (el, done) => {
      const content = el.querySelector('.nav-group-items')
      if (!content) return done()

      const height = content.scrollHeight
      el.style.height = '0'
      el.style.overflow = 'hidden'

      requestAnimationFrame(() => {
        el.style.transition = 'height 0.3s ease'
        el.style.height = `${height}px`

        const onTransitionEnd = () => {
          el.removeEventListener('transitionend', onTransitionEnd)
          el.style.height = ''
          el.style.overflow = ''
          done()
        }

        el.addEventListener('transitionend', onTransitionEnd)
      })
    }

    const afterEnterTransition = (el) => {
      el.style.height = ''
      el.style.overflow = ''
    }

    const leaveTransition = (el, done) => {
      const content = el.querySelector('.nav-group-items')
      if (!content) return done()

      const height = content.scrollHeight
      el.style.height = `${height}px`
      el.style.overflow = 'hidden'

      requestAnimationFrame(() => {
        el.style.transition = 'height 0.2s ease'
        el.style.height = '0'

        const onTransitionEnd = () => {
          el.removeEventListener('transitionend', onTransitionEnd)
          done()
        }

        el.addEventListener('transitionend', onTransitionEnd)
      })
    }

    onMounted(() => {
      checkMobile()
      window.addEventListener('resize', checkMobile)

      // Abrir grupo que contiene la ruta actual
      const currentPath = window.location.pathname
      const currentGroup = navGroups.value.find(group =>
        group.items.some(item => item.path === currentPath))

      if (currentGroup) {
        openGroups.value = [currentGroup.title]
      }
    })

    return {
      isAdmin,
      canCreate,
      canRead,
      navGroups,
      isGroupOpen,
      toggleGroup,
      hoveredGroup,
      isMobile,
      env: import.meta.env,
      groupWrapper,
      setGroupContentRef,
      enterTransition,
      afterEnterTransition,
      leaveTransition
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 16rem;
  background: linear-gradient(180deg, #ffffff 0%, #fafaf9 100%);
  border-right: 1px solid var(--warm-gray-200);
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 50;
  overflow-y: auto;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
  scrollbar-width: thin;
  scrollbar-color: var(--warm-gray-300) transparent;
}

.sidebar-collapsed {
  width: 4rem;
}

.sidebar-mobile-closed {
  transform: translateX(-100%);
}

.sidebar-mobile-open {
  transform: translateX(0);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--wine-50);
  position: sticky;
  top: 0;
  z-index: 10;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-icon {
  color: var(--wine-600);
  font-size: 1.5rem;
  flex-shrink: 0;
}

.brand-text {
  font-size: 1rem;
  font-weight: 600;
  color: var(--warm-gray-800);
  white-space: nowrap;
  overflow: hidden;
  max-width: 210px;
  text-overflow: ellipsis;
}

.close-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: var(--warm-gray-100);
  color: var(--wine-600);
}

.nav-container {
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin: 0.25rem 0;
  border-radius: 0.75rem;
  color: var(--warm-gray-600);
  text-decoration: none;
  transition: all 0.2s ease;
  position: relative;
}

.nav-item:hover {
  background: var(--warm-gray-100);
  color: var(--warm-gray-800);
}

.nav-item-active {
  background: linear-gradient(135deg, var(--wine-100) 0%, var(--wine-50) 100%);
  color: var(--wine-700);
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(199, 62, 62, 0.1);
}

.nav-icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.sidebar-collapsed .nav-icon {
  margin-right: 0;
}

.nav-text {
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
}

.nav-group {
  margin: 0.5rem 0;
  position: relative;
}

.nav-group-title {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  cursor: pointer;
  color: var(--warm-gray-600);
  transition: all 0.2s ease;
  user-select: none;
}

.nav-group-title:hover {
  background: var(--warm-gray-100);
  color: var(--warm-gray-800);
}

.group-icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.sidebar-collapsed .group-icon {
  margin-right: 0;
}

.group-text {
  font-size: 0.875rem;
  font-weight: 500;
  flex-grow: 1;
  white-space: nowrap;
  overflow: hidden;
}

.group-arrow {
  font-size: 0.875rem;
  color: var(--warm-gray-400);
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.rotate-180 {
  transform: rotate(180deg);
}

.group-tooltip {
  position: absolute;
  left: 100%;
  top: 0;
  margin-left: 0.5rem;
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  padding: 1rem;
  min-width: 200px;
  opacity: 0;
  visibility: hidden;
  transform: translateX(-10px);
  transition: all 0.2s ease;
  z-index: 100;
}

.tooltip-visible {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
}

.tooltip-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-800);
  margin-bottom: 0.5rem;
}

.tooltip-items {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.tooltip-item {
  padding: 0.5rem;
  border-radius: 0.5rem;
  color: var(--warm-gray-600);
  text-decoration: none;
  font-size: 0.8rem;
  transition: all 0.2s ease;
}

.tooltip-item:hover {
  background: var(--warm-gray-100);
  color: var(--warm-gray-800);
}

.tooltip-item-active {
  background: var(--wine-100);
  color: var(--wine-700);
  font-weight: 500;
}

.nav-group-items-wrapper {
  overflow: hidden;
}

.nav-group-items {
  padding-left: 2.5rem;
  margin-top: 0.25rem;
  padding-bottom: 0.5rem;
}

.nav-subitem {
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  margin: 0.2rem 0;
  border-radius: 0.5rem;
  color: var(--warm-gray-600);
  text-decoration: none;
  font-size: 0.8rem;
  position: relative;
  transition: all 0.2s ease;
}

.nav-subitem:hover {
  color: var(--warm-gray-800);
  background: var(--warm-gray-50);
}

.nav-subitem-active {
  color: var(--wine-700);
  font-weight: 500;
  background: var(--wine-50);
}

.subitem-bullet {
  display: inline-block;
  width: 4px;
  height: 4px;
  background: var(--warm-gray-400);
  border-radius: 50%;
  margin-right: 0.75rem;
  flex-shrink: 0;
}

.nav-subitem-active .subitem-bullet {
  background: var(--wine-600);
}

/* Responsive */
@media (max-width: 1024px) {
  .sidebar {
    width: 18rem;
  }
}

/* Scrollbar personalizado para el sidebar */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar::-webkit-scrollbar-thumb {
  background: var(--warm-gray-300);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: var(--warm-gray-400);
}
</style>
