<template>
  <div id="app" class="min-h-screen bg-slate-50">
    <template v-if="!isLoading">
      <div v-if="!isAuthenticated" class="min-h-screen flex items-center justify-center"
           :style="`background: url('${fvfbackground}'); background-size: cover; background-repeat: no-repeat;`">
        <Login v-if="$router.currentRoute.value.name != 'ConfirmationConvocation'" />
        <ConvocationConfirmation v-else />
      </div>
      <div v-else class="min-h-screen flex flex-col">
        <Header @toggle-sidebar="toggleSidebar" :sidebar-collapsed="sidebarCollapsed" />
        <div class="flex flex-1 relative">
          <Sidebar
            :collapsed="sidebarCollapsed"
            :mobile-open="mobileSidebarOpen"
            @close-mobile="mobileSidebarOpen = false"
          />
          <main
            class="flex-1 overflow-y-auto transition-all duration-300 ease-in-out"
            :class="{
              'ml-64': !sidebarCollapsed && !isMobile,
              'ml-16': sidebarCollapsed && !isMobile,
              'ml-0': isMobile
            }"
          >
            <div class="p-4 sm:p-6">
              <router-view />
            </div>
          </main>
        </div>
      </div>
    </template>

    <!-- Overlay para móvil -->
    <div
      v-if="mobileSidebarOpen && isMobile && false"
      class="fixed inset-0 bg-black z-40 lg:hidden"
      style="opacity: 0.8;"
      @click="mobileSidebarOpen = false"
    ></div>
  </div>
</template>

<script>
import { computed, onMounted, ref, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import Header from './components/Layout/Header.vue'
import Sidebar from './components/Layout/Sidebar.vue'
import Login from './views/Login.vue'
import ConvocationConfirmation from './views/ConvocationConfirmation.vue'
import fvfbackground from './assets/images/fvfbackground.png'

export default {
  name: 'Sistema de Gestión de Jugadores',
  components: {
    Header,
    Sidebar,
    Login,
    ConvocationConfirmation
  },
  setup () {
    const store = useStore()

    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
    const isLoading = ref(true)
    const sidebarCollapsed = ref(false)
    const mobileSidebarOpen = ref(false)
    const isMobile = ref(false)

    const checkMobile = () => {
      isMobile.value = window.innerWidth < 1024
      if (!isMobile.value) {
        mobileSidebarOpen.value = false
      }
    }

    const toggleSidebar = () => {
      if (isMobile.value) {
        mobileSidebarOpen.value = !mobileSidebarOpen.value
      } else {
        sidebarCollapsed.value = !sidebarCollapsed.value
      }
    }

    onMounted(async () => {
      checkMobile()
      window.addEventListener('resize', checkMobile)

      const token = localStorage.getItem('token')
      if (token) {
        try {
          await store.dispatch('auth/verifyToken')
        } catch (error) {
          console.error('Error verificando token:', error)
          localStorage.removeItem('token')
        } finally {
          isLoading.value = false
        }
      } else {
        isLoading.value = false
      }
    })

    onUnmounted(() => {
      window.removeEventListener('resize', checkMobile)
    })

    return {
      isAuthenticated,
      isLoading,
      fvfbackground,
      sidebarCollapsed,
      mobileSidebarOpen,
      isMobile,
      toggleSidebar
    }
  }
}
</script>

<style>
:root {
  /* Paleta vinotinto moderna y equilibrada */
  --wine-50: #fdf2f2;
  --wine-100: #fce7e7;
  --wine-200: #f9d2d2;
  --wine-300: #f4b0b0;
  --wine-400: #ec8080;
  --wine-500: #dc5656;
  --wine-600: #c73e3e;
  --wine-700: #a73232;
  --wine-800: #8b2e2e;
  --wine-900: #742d2d;

  /* Grises cálidos que complementan */
  --warm-gray-50: #fafaf9;
  --warm-gray-100: #f5f5f4;
  --warm-gray-200: #e7e5e4;
  --warm-gray-300: #d6d3d1;
  --warm-gray-400: #a8a29e;
  --warm-gray-500: #78716c;
  --warm-gray-600: #57534e;
  --warm-gray-700: #44403c;
  --warm-gray-800: #292524;
  --warm-gray-900: #1c1917;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--warm-gray-800);
}

/* Scrollbar personalizado */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: var(--warm-gray-100);
}

::-webkit-scrollbar-thumb {
  background: var(--warm-gray-300);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--warm-gray-400);
}

/* Transición suave para cambios de modo */
html, body, .header, .card, .stat-card, .table-header, .table-body {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
</style>
