<template>
  <header class="header">
    <div class="header-container">
      <div class="header-left">
        <button
          @click="$emit('toggle-sidebar')"
          class="sidebar-toggle lg:!hidden"
        >
          <el-icon size="20">
            <Menu v-if="!sidebarCollapsed" />
            <Expand v-else />
          </el-icon>
        </button>

        <h1 class="header-title">
          <el-icon class="header-icon !text-red-950"><Trophy /></el-icon>
          <span class="hidden sm:inline text-red-950">{{ env.VITE_APP_NAME || 'Sistema de Gestión' }}</span>
        </h1>
        <div class="date-time-container">
          <span class="date-time flex items-center justify-center gap-1 text-center"><svg xmlns="http://www.w3.org/2000/svg" class="-mt-0.5 hidden md:block" width="14" height="14" viewBox="0 0 24 24"><g fill="none" stroke="#555" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v3.764a2 2 0 0 0 1.106 1.789L16 14"/></g></svg> {{ venezuelaTime }} (Venezuela)</span> |
          <span class="date-time flex items-center justify-center gap-1 text-center"><svg xmlns="http://www.w3.org/2000/svg" class="-mt-0.5 hidden md:block" width="14" height="14" viewBox="0 0 24 24"><g fill="none" stroke="#555" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v3.764a2 2 0 0 0 1.106 1.789L16 14"/></g></svg>  {{ zurichTime }} (Zurich)</span> |
          <span class="date-time flex items-center justify-center gap-1 text-center"><svg xmlns="http://www.w3.org/2000/svg" class="-mt-0.5 hidden md:block" width="14" height="14" viewBox="0 0 24 24"><g fill="none" stroke="#555" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v3.764a2 2 0 0 0 1.106 1.789L16 14"/></g></svg>  {{ miamiTime }} (Miami)</span>
        </div>
      </div>

      <div class="header-right">
        <button
          v-if="false"
          @click="toggleDarkMode"
          class="theme-toggle"
        >
          <el-icon size="20">
            <Sunny v-if="isDarkMode" />
            <Moon v-else />
          </el-icon>
        </button>

        <!-- Notificaciones -->
        <div class="notification-container">
          <el-badge :value="unreadNotifications" :hidden="unreadNotifications === 0">
            <button
              class="notification-button"
              @click="showNotifications = true"
            >
              <el-icon size="20"><Bell /></el-icon>
            </button>
          </el-badge>
        </div>

        <!-- Menú de usuario -->
        <el-dropdown @command="handleCommand" class="user-dropdown">
          <div class="user-menu-trigger">
            <el-avatar :size="36" :src="userAvatar" class="user-avatar">
              {{ userInitials }}
            </el-avatar>
            <div class="user-info hidden sm:block">
              <div class="user-name">
                {{ user.first_name }} {{ user.last_name }}
              </div>
              <div class="user-role">{{ user.role_name }}</div>
            </div>
            <el-icon class="dropdown-icon hidden sm:block"><ArrowDown /></el-icon>
          </div>

          <template #dropdown>
            <el-dropdown-menu class="dropdown-menu">
              <el-dropdown-item command="profile" class="dropdown-item">
                <el-icon class="dropdown-item-icon"><User /></el-icon>
                <span>Mi Perfil</span>
              </el-dropdown-item>
              <el-dropdown-item v-if="false" command="settings" class="dropdown-item">
                <el-icon class="dropdown-item-icon"><Setting /></el-icon>
                <span>Configuración</span>
              </el-dropdown-item>
              <el-dropdown-item divided command="logout" class="dropdown-item logout-item">
                <el-icon class="dropdown-item-icon"><SwitchButton /></el-icon>
                <span>Cerrar Sesión</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- Drawer de notificaciones -->
    <el-drawer
      v-model="showNotifications"
      title="Notificaciones"
      direction="rtl"
      size="400px"
      class="notification-drawer"
    >
      <NotificationPanel @close="showNotifications = false" />
    </el-drawer>

  </header>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Menu, Expand } from '@element-plus/icons-vue'
import NotificationPanel from '../Notifications/NotificationPanel.vue'

export default {
  name: 'Header',
  components: {
    NotificationPanel,
    Menu,
    Expand
  },
  props: {
    sidebarCollapsed: {
      type: Boolean,
      default: false
    }
  },
  emits: ['toggle-sidebar'],
  setup () {
    const store = useStore()
    const router = useRouter()
    const showNotifications = ref(false)
    const isDarkMode = ref(false)

    const user = computed(() => store.getters['auth/user'])
    const unreadNotifications = computed(() => store.getters['notifications/unreadCount'])

    store.dispatch('notifications/fetchUnreadCount')

    const userInitials = computed(() => {
      if (!user.value) return ''
      return `${user.value.first_name?.[0] || ''}${user.value.last_name?.[0] || ''}`
    })

    const userAvatar = computed(() => {
      return user.value?.avatar_url || null
    })

    const handleCommand = async (command) => {
      switch (command) {
      case 'profile':
        router.push('/profile')
        break
      case 'settings':
        router.push('/settings')
        break
      case 'logout':
        try {
          await ElMessageBox.confirm(
            '¿Estás seguro de que quieres cerrar sesión?',
            'Confirmar',
            {
              confirmButtonText: 'Sí',
              cancelButtonText: 'Cancelar',
              type: 'warning'
            }
          )
          await store.dispatch('auth/logout')
          ElMessage.success('Sesión cerrada exitosamente')
        } catch (error) {
          // Usuario canceló
        }
        break
      }
    }

    onMounted(() => {
      store.dispatch('notifications/fetchNotifications')

      const savedMode = localStorage.getItem('darkMode')
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

      isDarkMode.value = savedMode ? savedMode === 'true' : systemPrefersDark
      applyDarkMode(isDarkMode.value)
    })

     const toggleDarkMode = () => {
      isDarkMode.value = !isDarkMode.value
      localStorage.setItem('darkMode', isDarkMode.value)
      applyDarkMode(isDarkMode.value)
    }

    const applyDarkMode = (enabled) => {
      if (enabled && false) {
        document.getElementsByTagName('html')[0].classList.add('dark-mode')
      } else {
        document.getElementsByTagName('html')[0].classList.remove('dark-mode')
      }
    }    

    // Function to format time with timezone
    const formatTime = (date, timeZone, showSeconds = true) => {
      const options = {
        timeZone: timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true, // Use 12-hour format with AM/PM
        ...(showSeconds && { second: '2-digit' }) // Conditionally add seconds
      };
      return date.toLocaleTimeString('es-ES', options);
    };

    // Reactive references for time in different locations
    const venezuelaTime = ref(formatTime(new Date(), 'America/Caracas'));
    const zurichTime = ref(formatTime(new Date(), 'Europe/Zurich'));
    const miamiTime = ref(formatTime(new Date(), 'America/New_York'));

    // Update times every second
    setInterval(() => {
      venezuelaTime.value = formatTime(new Date(), 'America/Caracas');
      zurichTime.value = formatTime(new Date(), 'Europe/Zurich');
      miamiTime.value = formatTime(new Date(), 'America/New_York');
    }, 1000);

    return {
      user,
      userInitials,
      userAvatar,
      unreadNotifications,
      showNotifications,
      handleCommand,
      env: import.meta.env,
      isDarkMode,
      toggleDarkMode,
      venezuelaTime,
      zurichTime,
      miamiTime
    }
  }
}
</script>

<style scoped>
.header {
  background: linear-gradient(135deg, #ffffff 0%, #fafaf9 100%);
  border-bottom: 1px solid var(--warm-gray-200);
  padding: 0.75rem 1.5rem;
  position: sticky;
  top: 0;
  z-index: 30;
  backdrop-filter: blur(8px);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 100%;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sidebar-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
}

.sidebar-toggle:hover {
  background: var(--warm-gray-100);
  color: var(--wine-600);
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-800);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0;
}

.date-time-container {
  font-size: 0.9rem;
  color: var(--warm-gray-600);
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-top: 6px;
  margin-left: 12px;
}

.header-icon {
  color: var(--wine-600);
  font-size: 1.5rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.notification-container {
  display: flex;
  align-items: center;
}

.notification-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
}

.notification-button:hover {
  background: var(--warm-gray-100);
  color: var(--wine-600);
}

.user-dropdown {
  cursor: pointer;
}

.user-menu-trigger {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.user-menu-trigger:hover {
  background: var(--warm-gray-100);
}

.user-avatar {
  background: linear-gradient(135deg, var(--wine-600) 0%, var(--wine-700) 100%);
  color: white;
  font-weight: 500;
  border: 2px solid var(--warm-gray-200);
}

.user-info {
  text-align: left;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-800);
  line-height: 1.2;
}

.user-role {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  line-height: 1.2;
}

.dropdown-icon {
  color: var(--warm-gray-500);
  transition: all 0.2s ease;
}

.user-dropdown:hover .dropdown-icon {
  color: var(--wine-600);
}

.dropdown-menu {
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 0.5rem 0;
  min-width: 180px;
  border-radius: 0.75rem;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: var(--warm-gray-700);
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background: var(--warm-gray-50);
  color: var(--warm-gray-800);
}

.dropdown-item-icon {
  font-size: 1rem;
  color: var(--warm-gray-500);
}

.logout-item {
  color: var(--wine-600);
}

.logout-item:hover {
  background: var(--wine-50);
  color: var(--wine-700);
}

.logout-item .dropdown-item-icon {
  color: var(--wine-600);
}

@media (max-width: 640px) {
  .header {
    padding: 0.75rem 1rem;
  }
}

:deep(.el-overlay) {
  height: 100vh;
}

:deep(.el-drawer__header) {
  margin-bottom: 0px!important;
}

/* Nuevos estilos para modo oscuro */
.header.dark-mode {
  background: linear-gradient(135deg, #1a1a1a 0%, #121212 100%);
  border-bottom: 1px solid var(--dark-gray-700);
}

.dark-mode .sidebar-toggle {
  color: var(--dark-gray-400);
}

.dark-mode .sidebar-toggle:hover {
  background: var(--dark-gray-700);
  color: var(--wine-400);
}

.dark-mode .header-title {
  color: var(--dark-gray-200);
}

.dark-mode .notification-button {
  color: var(--dark-gray-400);
}

.dark-mode .notification-button:hover {
  background: var(--dark-gray-700);
  color: var(--wine-400);
}

.dark-mode .user-menu-trigger:hover {
  background: var(--dark-gray-700);
}

.dark-mode .user-name {
  color: var(--dark-gray-200);
}

.dark-mode .user-role {
  color: var(--dark-gray-400);
}

.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 0.5rem;
}

.theme-toggle:hover {
  background: var(--warm-gray-100);
  color: var(--wine-600);
}

.dark-mode .theme-toggle {
  color: var(--dark-gray-400);
}

.dark-mode .theme-toggle:hover {
  background: var(--dark-gray-700);
  color: var(--wine-400);
}
</style>
