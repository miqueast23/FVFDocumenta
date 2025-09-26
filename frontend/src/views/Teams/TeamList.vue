<template>
  <div class="team-list-container">
    <!-- Header -->
    <div class="team-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Gestión de Equipos</h1>
          <p class="page-subtitle">Administra todos los equipos y selecciones</p>
        </div>
        <div v-if="canCreate" class="header-actions">
          <el-button @click="$router.push('/teams/create')" class="create-btn">
            <el-icon><Plus /></el-icon>
            Crear Equipo
          </el-button>
        </div>
      </div>
    </div>

    <!-- Filtros y búsqueda -->
    <div class="filters-section">
      <div class="filters-content">
        <div class="search-container">
          <el-input
            v-model="filters.search"
            placeholder="Buscar equipos por nombre, categoría o género..."
            prefix-icon="Search"
            clearable
            @input="handleSearch"
            class="search-input"
          />
        </div>
        <div class="filter-actions">
          <el-button @click="clearFilters" class="clear-btn">
            <el-icon><Refresh /></el-icon>
            Limpiar
          </el-button>
          <el-button @click="fetchTeams" class="update-btn">
            <el-icon><Search /></el-icon>
            Actualizar
          </el-button>
        </div>
      </div>
    </div>

    <!-- Estadísticas rápidas -->
    <div class="stats-grid">
      <div class="stat-card total">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><UserFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ teams.length }}</div>
            <div class="stat-label">Total Equipos</div>
          </div>
        </div>
        <div class="stat-trend">
          <el-icon class="trend-icon"><TrendCharts /></el-icon>
        </div>
      </div>

      <div class="stat-card players">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ totalPlayers }}</div>
            <div class="stat-label">Total Jugadores</div>
          </div>
        </div>
        <div class="stat-average">
          {{ averagePlayersPerTeam }} promedio
        </div>
      </div>

      <div class="stat-card categories">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Trophy /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ uniqueCategories.length }}</div>
            <div class="stat-label">Categorías</div>
          </div>
        </div>
        <div class="stat-list">
          {{ uniqueCategories.slice(0, 2).join(', ') }}
          <span v-if="uniqueCategories.length > 2">...</span>
        </div>
      </div>

      <div class="stat-card genders">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Avatar /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ uniqueGenders.length }}</div>
            <div class="stat-label">Géneros</div>
          </div>
        </div>
        <div class="stat-distribution">
          <div v-for="gender in genderDistribution" :key="gender.name" class="gender-item">
            <span class="gender-name">{{ gender.name }}</span>
            <span class="gender-count">{{ gender.count }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Lista de equipos -->
    <div class="teams-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Equipos Registrados</h3>
          <p class="section-subtitle">{{ pagination.total }} equipos encontrados</p>
        </div>
        <div class="view-options">
          <el-button-group class="view-toggle gap-2 !flex">
            <el-button
              :type="viewMode === 'grid' ? 'primary' : ''"
              @click="viewMode = 'grid'"
              size="small"
            >
              <el-icon><Grid /></el-icon>
            </el-button>
            <el-button
              :type="viewMode === 'list' ? 'primary' : ''"
              @click="viewMode = 'list'"
              size="small"
            >
              <el-icon><List /></el-icon>
            </el-button>
          </el-button-group>
        </div>
      </div>

      <div v-loading="loading" class="teams-content">
        <div v-if="teams.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon"><UserFilled /></el-icon>
          <div class="empty-title">No hay equipos</div>
          <div class="empty-description">Comienza creando tu primer equipo</div>
          <el-button v-if="canCreate" @click="$router.push('/teams/create')" class="empty-action">
            <el-icon><Plus /></el-icon>
            Crear Primer Equipo
          </el-button>
        </div>

        <!-- Vista de tarjetas -->
        <div v-else-if="viewMode === 'grid'" class="teams-grid">
          <div
            v-for="team in teams"
            :key="team.id"
            class="team-card"
            @click="$router.push(`/teams/${team.id}`)"
          >
            <div class="card-header">
              <div class="team-info">
                <div class="team-avatar">
                  {{ team.name.charAt(0).toUpperCase() }}
                </div>
                <div class="team-details">
                  <h3 class="team-name">{{ team.name }}</h3>
                  <div class="team-meta">
                    <el-tag type="primary" size="small" class="category-tag">
                      {{ team.category }}
                    </el-tag>
                    <el-tag
                      :type="getGenderTagType(team.gender)"
                      size="small"
                      class="gender-tag"
                    >
                      {{ formatGender(team.gender) }}
                    </el-tag>
                  </div>
                </div>
              </div>
              <el-dropdown @command="(command) => handleAction(command, team)" @click.stop>
                <el-button type="text" class="menu-btn">
                  <el-icon><More /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="view">
                      <el-icon><View /></el-icon>
                      Ver Detalles
                    </el-dropdown-item>
                    <el-dropdown-item command="edit" v-if="canUpdate">
                      <el-icon><Edit /></el-icon>
                      Editar
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided v-if="canDelete">
                      <el-icon><Delete /></el-icon>
                      Eliminar
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <div class="card-content">
              <div class="players-info">
                <div class="players-count">
                  <el-icon class="players-icon"><User /></el-icon>
                  <span class="count-number">{{ team.player_count || 0 }}</span>
                  <span class="count-label">jugadores</span>
                </div>
                <div class="players-progress">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      :style="{ width: `${Math.min((team.player_count || 0) / 25 * 100, 100)}%` }"
                    ></div>
                  </div>
                </div>
              </div>

              <div v-if="team.description" class="team-description">
                {{ truncateText(team.description, 80) }}
              </div>
            </div>

            <div class="card-footer">
              <div class="creation-date">
                <el-icon class="date-icon"><Calendar /></el-icon>
                <span>Creado {{ formatDateRelative(team.created_at) }}</span>
              </div>
              <div class="team-status">
                <div class="status-indicator active"></div>
                <span class="status-text">Activo</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Vista de lista -->
        <div v-else class="teams-table">
          <div class="table-container">
            <table class="data-table">
              <thead class="table-header">
                <tr>
                  <th class="table-header-cell">Equipo</th>
                  <th class="table-header-cell">Categoría</th>
                  <th class="table-header-cell">Género</th>
                  <th class="table-header-cell">Jugadores</th>
                  <th class="table-header-cell">Fecha de Creación</th>
                  <th class="table-header-cell">Acciones</th>
                </tr>
              </thead>
              <tbody class="table-body">
                <tr v-for="team in teams" :key="team.id" class="table-row">
                  <td class="table-cell">
                    <div class="team-info-table">
                      <div class="team-avatar-small">
                        {{ team.name.charAt(0).toUpperCase() }}
                      </div>
                      <div class="team-details-table">
                        <div class="team-name-table">{{ team.name }}</div>
                        <div v-if="team.description" class="team-description-table">
                          {{ truncateText(team.description, 50) }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-tag type="primary" size="small">{{ team.category }}</el-tag>
                  </td>
                  <td class="table-cell">
                    <el-tag :type="getGenderTagType(team.gender)" size="small">
                      {{ formatGender(team.gender) }}
                    </el-tag>
                  </td>
                  <td class="table-cell">
                    <div class="players-count-table">
                      <el-icon class="players-icon-table"><User /></el-icon>
                      <span class="count-text">{{ team.player_count || 0 }}</span>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="date-info">
                      <div class="date-primary">{{ formatDate(team.created_at) }}</div>
                      <div class="date-relative">{{ formatDateRelative(team.created_at) }}</div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="action-buttons">
                      <el-tooltip content="Ver" placement="top">
                        <el-button size="small" @click="$router.push(`/teams/${team.id}`)" class="action-btn view">
                          <el-icon><View /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Editar" placement="top">
                        <el-button
                          v-if="canUpdate"
                          size="small"
                          @click="$router.push(`/teams/${team.id}/edit`)"
                          class="action-btn edit"
                        >
                          <el-icon><Edit /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Eliminar" placement="top">
                        <el-button
                          v-if="canDelete"
                          size="small"
                          @click="handleAction('delete', team)"
                          class="action-btn delete"
                        >
                          <el-icon><Delete /></el-icon>
                        </el-button>
                      </el-tooltip>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div v-if="pagination.total > pagination.limit" class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.limit"
          :page-sizes="[12, 24, 48]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchTeams"
          @current-change="fetchTeams"
          class="custom-pagination"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Refresh,
  Search,
  UserFilled,
  User,
  Trophy,
  Avatar,
  TrendCharts,
  Grid,
  List,
  More,
  View,
  Edit,
  Delete,
  Calendar
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'TeamList',
  components: {
    Plus,
    Refresh,
    Search,
    UserFilled,
    User,
    Trophy,
    Avatar,
    TrendCharts,
    Grid,
    List,
    More,
    View,
    Edit,
    Delete,
    Calendar
  },
  setup () {
    const store = useStore()
    const router = useRouter()

    const loading = ref(false)
    const teams = ref([])
    const viewMode = ref('grid')

    const filters = reactive({
      search: ''
    })

    const pagination = reactive({
      page: 1,
      limit: 12,
      total: 0
    })

    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    const totalPlayers = computed(() => {
      return teams.value.reduce((total, team) => total + (parseInt(team.player_count) || 0), 0)
    })

    const averagePlayersPerTeam = computed(() => {
      return teams.value.length > 0 ? Math.round(totalPlayers.value / teams.value.length) : 0
    })

    const uniqueCategories = computed(() => {
      return [...new Set(teams.value.map(team => team.category))]
    })

    const uniqueGenders = computed(() => {
      return [...new Set(teams.value.map(team => team.gender))]
    })

    const genderDistribution = computed(() => {
      const distribution = {}
      teams.value.forEach(team => {
        distribution[team.gender] = (distribution[team.gender] || 0) + 1
      })

      return Object.entries(distribution).map(([name, count]) => ({
        name: formatGender(name),
        count
      }))
    })

    let searchTimeout = null

    const fetchTeams = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.page,
          limit: pagination.limit
        }

        if (filters.search) params.search = filters.search

        const response = await api.get('/teams', { params })
        teams.value = response.data.teams
        pagination.total = response.data.pagination.total
      } catch (error) {
        ElMessage.error('Error cargando equipos')
      } finally {
        loading.value = false
      }
    }

    const handleSearch = () => {
      clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        pagination.page = 1
        fetchTeams()
      }, 500)
    }

    const clearFilters = () => {
      filters.search = ''
      pagination.page = 1
      fetchTeams()
    }

    const handleAction = async (command, team) => {
      switch (command) {
      case 'view':
        router.push(`/teams/${team.id}`)
        break
      case 'edit':
        router.push(`/teams/${team.id}/edit`)
        break
      case 'delete':
        await handleDelete(team)
        break
      }
    }

    const handleDelete = async (team) => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar el equipo ${team.name}?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/teams/${team.id}`)
        ElMessage.success('Equipo eliminado exitosamente')
        fetchTeams()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando equipo')
        }
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateRelative = (date) => {
      return dayjs(date).fromNow()
    }

    const formatGender = (gender) => {
      const genderMap = {
        masculino: 'Masculino',
        femenino: 'Femenino',
        mixto: 'Mixto'
      }
      return genderMap[gender] || gender
    }

    const getGenderTagType = (gender) => {
      const typeMap = {
        masculino: 'primary',
        femenino: 'success',
        mixto: 'warning'
      }
      return typeMap[gender] || 'info'
    }

    const truncateText = (text, length) => {
      return text.length > length ? text.substring(0, length) + '...' : text
    }

    onMounted(() => {
      fetchTeams()
    })

    return {
      loading,
      teams,
      viewMode,
      filters,
      pagination,
      canCreate,
      canUpdate,
      canDelete,
      totalPlayers,
      averagePlayersPerTeam,
      uniqueCategories,
      uniqueGenders,
      genderDistribution,
      fetchTeams,
      handleSearch,
      clearFilters,
      handleAction,
      formatDate,
      formatDateRelative,
      formatGender,
      getGenderTagType,
      truncateText
    }
  }
}
</script>

<style scoped>
.team-list-container {
  max-width: 1800px;
  margin: 0 auto;
}

.team-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.header-info {
  flex: 1;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 1rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.create-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.create-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.filters-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.filters-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.search-container {
  flex: 1;
  max-width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.search-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.filter-actions {
  display: flex;
  gap: 0.75rem;
}

.clear-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.clear-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.update-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.update-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
}

.stat-card.total::before {
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.stat-card.players::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.categories::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.genders::before {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.stat-icon-container {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.stat-card.total .stat-icon-container {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
}

.stat-card.players .stat-icon-container {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-card.categories .stat-icon-container {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-card.genders .stat-icon-container {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.stat-icon {
  color: white;
  font-size: 1.5rem;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin-top: 0.25rem;
  font-weight: 500;
}

.stat-trend {
  position: absolute;
  top: 1rem;
  right: 1rem;
  opacity: 0.3;
}

.trend-icon {
  font-size: 1.5rem;
  color: var(--warm-gray-400);
}

.stat-average {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 500;
}

.stat-list {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 500;
}

.stat-distribution {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.gender-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
}

.gender-name {
  color: var(--warm-gray-600);
}

.gender-count {
  color: var(--warm-gray-900);
  font-weight: 600;
}

.teams-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.section-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.view-options {
  display: flex;
  gap: 1rem;
}

.view-toggle :deep(.el-button) {
  border-radius: 0.5rem;
}

.teams-content {
  min-height: 400px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  color: var(--warm-gray-300);
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin-bottom: 2rem;
}

.empty-action {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
}

.teams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  padding: 1.5rem;
}

.team-card {
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 1rem;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.team-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.team-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  border-color: var(--wine-200);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.team-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.team-avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.team-details {
  flex: 1;
  min-width: 0;
}

.team-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.team-meta {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.category-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  font-size: 0.75rem;
}

.gender-tag {
  font-size: 0.75rem;
}

.menu-btn {
  color: var(--warm-gray-400);
  transition: color 0.2s ease;
}

.menu-btn:hover {
  color: var(--warm-gray-600);
}

.card-content {
  margin-bottom: 1rem;
}

.players-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.players-count {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.players-icon {
  color: var(--wine-600);
  font-size: 1rem;
}

.count-number {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--warm-gray-900);
}

.count-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.players-progress {
  flex: 1;
  margin-left: 1rem;
}

.progress-bar {
  height: 0.5rem;
  background: var(--warm-gray-200);
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
  border-radius: 9999px;
  transition: width 0.3s ease;
}

.team-description {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  line-height: 1.4;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid var(--warm-gray-200);
}

.creation-date {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.date-icon {
  font-size: 0.875rem;
}

.team-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-indicator {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
}

.status-indicator.active {
  background: #10b981;
}

.status-text {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  font-weight: 500;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  background: var(--warm-gray-50);
}

.table-header-cell {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: var(--warm-gray-800);
  border-bottom: 1px solid var(--warm-gray-200);
  white-space: nowrap;
}

.table-body {
  background: white;
}

.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background: var(--wine-50);
}

.table-cell {
  padding: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
  vertical-align: top;
}

.team-info-table {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.team-avatar-small {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.team-details-table {
  flex: 1;
  min-width: 0;
}

.team-name-table {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
  text-align: center;
  margin: auto;
  width: fit-content;
}

.team-description-table {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.players-count-table {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-align: center;
  margin: auto;
  width: fit-content;
}

.players-icon-table {
  color: var(--wine-600);
  font-size: 0.875rem;
}

.count-text {
  font-weight: 600;
  color: var(--warm-gray-900);
}

.date-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: center;
  margin: auto;
  width: fit-content;
}

.date-primary {
  font-weight: 500;
  color: var(--warm-gray-900);
  font-size: 0.875rem;
}

.date-relative {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.action-btn {
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn.view {
  background: var(--wine-50);
  border: 1px solid var(--wine-200);
  color: var(--wine-600);
}

.action-btn.view:hover {
  background: var(--wine-600);
  color: white;
}

.action-btn.edit {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0369a1;
}

.action-btn.edit:hover {
  background: #0369a1;
  color: white;
}

.action-btn.delete {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.action-btn.delete:hover {
  background: #dc2626;
  color: white;
}

.pagination-section {
  display: flex;
  justify-content: center;
  padding: 1.5rem;
  border-top: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.custom-pagination :deep(.btn-prev),
.custom-pagination :deep(.btn-next),
.custom-pagination :deep(.number) {
  border-color: var(--warm-gray-300);
  border-radius: 0.5rem;
}

.custom-pagination :deep(.number:hover) {
  color: var(--wine-700);
  border-color: var(--wine-300);
}

.custom-pagination :deep(.number.is-active) {
  background: var(--wine-600);
  border-color: var(--wine-600);
  color: white;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .filters-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-actions {
    justify-content: space-between;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .section-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .teams-grid {
    grid-template-columns: 1fr;
    padding: 1rem;
  }

  .table-container {
    overflow-x: auto;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons button {
    margin-left: 0;
    margin: auto;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .team-card {
    padding: 1rem;
  }
}

.table-cell {
  text-align: center;
  margin: auto;
  width: fit-content;
}

</style>
