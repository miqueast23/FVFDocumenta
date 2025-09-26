<template>
  <div class="convocation-list-container">
    <!-- Header -->
    <div class="convocation-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Convocatorias</h1>
          <p class="page-subtitle">Gestiona todas las convocatorias y eventos</p>
        </div>
        <div v-if="canCreate" class="header-actions">
          <el-button @click="$router.push('/convocations/create')" class="create-btn">
            <el-icon><Plus /></el-icon>
            Nueva Convocatoria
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
            placeholder="Buscar convocatorias por título, ubicación o descripción..."
            prefix-icon="Search"
            clearable
            @input="handleSearch"
            class="search-input"
          />
        </div>
        <div class="filter-controls">
          <el-select
            v-model="filters.status"
            placeholder="Estado"
            clearable
            @change="fetchConvocations"
            class="status-select"
          >
            <el-option label="Próximas" value="upcoming">
              <div class="option-content">
                <el-icon class="option-icon upcoming"><Clock /></el-icon>
                <span>Próximas</span>
              </div>
            </el-option>
            <el-option label="En curso" value="ongoing">
              <div class="option-content">
                <el-icon class="option-icon ongoing"><Timer /></el-icon>
                <span>En curso</span>
              </div>
            </el-option>
            <el-option label="Finalizadas" value="finished">
              <div class="option-content">
                <el-icon class="option-icon finished"><Check /></el-icon>
                <span>Finalizadas</span>
              </div>
            </el-option>
          </el-select>

          <div class="filter-actions">
            <el-button @click="clearFilters" class="clear-btn">
              <el-icon><Refresh /></el-icon>
              Limpiar
            </el-button>
            <el-button @click="fetchConvocations" class="update-btn">
              <el-icon><Search /></el-icon>
              Actualizar
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas rápidas -->
    <div class="stats-grid">
      <div class="stat-card total">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Message /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ convocations.length }}</div>
            <div class="stat-label">Total Convocatorias</div>
          </div>
        </div>
        <div class="stat-trend">
          <el-icon class="trend-icon"><TrendCharts /></el-icon>
        </div>
      </div>

      <div class="stat-card upcoming">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ upcomingCount }}</div>
            <div class="stat-label">Próximas</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(upcomingCount, convocations.length) }}%
        </div>
      </div>

      <div class="stat-card ongoing">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Timer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ ongoingCount }}</div>
            <div class="stat-label">En Curso</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(ongoingCount, convocations.length) }}%
        </div>
      </div>

      <div class="stat-card finished">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Check /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ finishedCount }}</div>
            <div class="stat-label">Finalizadas</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(finishedCount, convocations.length) }}%
        </div>
      </div>
    </div>

    <!-- Lista de convocatorias -->
    <div class="convocations-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Lista de Convocatorias</h3>
          <p class="section-subtitle">{{ pagination.total }} convocatorias encontradas</p>
        </div>
        <div class="view-options">
          <el-button-group class="view-toggle">
            <el-button
              :type="viewMode === 'cards' ? 'primary' : ''"
              @click="viewMode = 'cards'"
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

      <div v-loading="loading" class="convocations-content">
        <div v-if="convocations.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon"><Message /></el-icon>
          <div class="empty-title">No hay convocatorias</div>
          <div class="empty-description">Comienza creando tu primera convocatoria</div>
          <el-button v-if="canCreate" @click="$router.push('/convocations/create')" class="empty-action">
            <el-icon><Plus /></el-icon>
            Nueva Convocatoria
          </el-button>
        </div>

        <!-- Vista de tarjetas -->
        <div v-else-if="viewMode === 'cards'" class="convocations-grid">
          <div
            v-for="convocation in convocations"
            :key="convocation.id"
            class="convocation-card"
            @click="$router.push(`/convocations/${convocation.id}`)"
          >
            <div class="card-header">
              <div class="convocation-info">
                <div class="convocation-icon" :class="getStatusClass(convocation.end_date)">
                  <el-icon>
                    <Clock v-if="isUpcoming(convocation.end_date)" />
                    <Timer v-else-if="isOngoing(convocation.end_date)" />
                    <Check v-else />
                  </el-icon>
                </div>
                <div class="convocation-details">
                  <h3 class="convocation-title">{{ convocation.title }}</h3>
                  <div class="convocation-meta">
                    <el-tag
                      :type="getStatusTagType(convocation.end_date)"
                      size="small"
                      class="status-tag"
                    >
                      {{ getStatusText(convocation.end_date) }}
                    </el-tag>
                  </div>
                </div>
              </div>
              <el-dropdown @command="(command) => handleAction(command, convocation)" @click.stop>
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
                    <el-dropdown-item command="resend" v-if="canCreate && false">
                      <el-icon><Message /></el-icon>
                      Reenviar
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
              <div class="event-details">
                <div class="detail-item">
                  <el-icon class="detail-icon"><Calendar /></el-icon>
                  <span v-if="convocation.start_date" class="detail-text">
                    {{ formatDate(convocation.start_date) }} - {{ formatDate(convocation.end_date) }}
                  </span>
                  <span v-else class="detail-text">
                    {{ formatDate(convocation.event_date) }}
                  </span>
                </div>

                <div v-if="convocation.location" class="detail-item">
                  <el-icon class="detail-icon"><Location /></el-icon>
                  <span class="detail-text">{{ convocation.location }}</span>
                </div>

                <div class="detail-item">
                  <el-icon class="detail-icon"><User /></el-icon>
                  <span class="detail-text">{{ convocation.player_count }} jugadores</span>
                </div>
              </div>

              <div v-if="convocation.description" class="convocation-description">
                {{ truncateText(convocation.description, 100) }}
              </div>
            </div>

            <div class="card-footer">
              <div class="creation-info">
                <span class="created-by">{{ convocation.created_by_name }} {{ convocation.created_by_lastname }}</span>
                <span class="created-date">{{ formatDateRelative(convocation.created_at) }}</span>
              </div>
              <div class="time-until">
                <span class="time-text">{{ getTimeUntilEvent(convocation.end_date) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Vista de lista -->
        <div v-else class="convocations-table">
          <div class="table-container">
            <table class="data-table">
              <thead class="table-header">
                <tr>
                  <th class="table-header-cell">Convocatoria</th>
                  <th class="table-header-cell">Fecha y Hora</th>
                  <th class="table-header-cell">Ubicación</th>
                  <th class="table-header-cell">Jugadores</th>
                  <th class="table-header-cell">Estado</th>
                  <th class="table-header-cell">Creado por</th>
                  <th class="table-header-cell">Acciones</th>
                </tr>
              </thead>
              <tbody class="table-body">
                <tr v-for="convocation in convocations" :key="convocation.id" class="table-row">
                  <td class="table-cell">
                    <div class="convocation-info-table">
                      <div class="convocation-icon-small" :class="getStatusClass(convocation.end_date)">
                        <el-icon>
                          <Clock v-if="isUpcoming(convocation.end_date)" />
                          <Timer v-else-if="isOngoing(convocation.end_date)" />
                          <Check v-else />
                        </el-icon>
                      </div>
                      <div class="convocation-details-table">
                        <div class="convocation-title-table">{{ convocation.title }}</div>
                        <div v-if="convocation.description" class="convocation-description-table">
                          {{ truncateText(convocation.description, 60) }}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="date-info">
                      <div class="date-primary">{{ formatDateTime(convocation.end_date) }}</div>
                      <div class="date-relative">{{ getTimeUntilEvent(convocation.end_date) }}</div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <span v-if="convocation.location" class="location-text">{{ convocation.location }}</span>
                    <span v-else class="no-location">No especificada</span>
                  </td>
                  <td class="table-cell">
                    <div class="players-count">
                      <el-icon class="players-icon"><User /></el-icon>
                      <span class="count-text">{{ convocation.player_count }}</span>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-tag
                      :type="getStatusTagType(convocation.end_date)"
                      size="small"
                    >
                      {{ getStatusText(convocation.end_date) }}
                    </el-tag>
                  </td>
                  <td class="table-cell">
                    <div class="creator-info">
                      <div class="creator-name">{{ convocation.created_by_name }} {{ convocation.created_by_lastname }}</div>
                      <div class="created-date">{{ formatDate(convocation.created_at) }}</div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="action-buttons">
                      <el-tooltip content="Ver" placement="top">
                        <el-button
                          size="small"
                          @click="$router.push(`/convocations/${convocation.id}`)"
                          class="action-btn view"
                        >
                          <el-icon><View /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Editar" placement="top">
                        <el-button
                          v-if="canUpdate"
                          size="small"
                          @click="handleAction('edit', convocation)"
                          class="action-btn edit"
                        >
                          <el-icon><Edit /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Eliminar" placement="top">
                        <el-button
                          v-if="canDelete"
                          size="small"
                          @click="handleAction('delete', convocation)"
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
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchConvocations"
          @current-change="fetchConvocations"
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
  Search,
  Clock,
  Timer,
  Check,
  Refresh,
  Message,
  TrendCharts,
  Grid,
  List,
  More,
  View,
  Edit,
  Delete,
  Calendar,
  Location,
  User
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'ConvocationList',
  components: {
    Plus,
    Search,
    Clock,
    Timer,
    Check,
    Refresh,
    Message,
    TrendCharts,
    Grid,
    List,
    More,
    View,
    Edit,
    Delete,
    Calendar,
    Location,
    User
  },
  setup () {
    const store = useStore()
    const router = useRouter()

    const loading = ref(false)
    const convocations = ref([])
    const viewMode = ref('cards')

    const filters = reactive({
      search: '',
      status: null
    })

    const pagination = reactive({
      page: 1,
      limit: 20,
      total: 0
    })

    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    const upcomingCount = computed(() => {
      return convocations.value.filter(c => isUpcoming(c.end_date)).length
    })

    const ongoingCount = computed(() => {
      return convocations.value.filter(c => isOngoing(c.end_date)).length
    })

    const finishedCount = computed(() => {
      return convocations.value.filter(c => isFinished(c.end_date)).length
    })

    let searchTimeout = null

    const getPercentage = (value, total) => {
      return total > 0 ? Math.round((value / total) * 100) : 0
    }

    const fetchConvocations = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.page,
          limit: pagination.limit
        }

        if (filters.search) params.search = filters.search
        if (filters.status) params.status = filters.status

        const response = await api.get('/convocations', { params })
        convocations.value = response.data.convocations
        pagination.total = response.data.pagination.total
      } catch (error) {
        ElMessage.error('Error cargando convocatorias')
      } finally {
        loading.value = false
      }
    }

    const handleSearch = () => {
      clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        pagination.page = 1
        fetchConvocations()
      }, 500)
    }

    const clearFilters = () => {
      filters.search = ''
      filters.status = null
      pagination.page = 1
      fetchConvocations()
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateTime = (date) => {
      return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const formatDateRelative = (date) => {
      return dayjs(date).fromNow()
    }

    const isUpcoming = (date) => {
      return dayjs(date).isAfter(dayjs())
    }

    const isOngoing = (date) => {
      const eventDate = dayjs(date)
      const now = dayjs()
      return eventDate.isSame(now, 'day')
    }

    const isFinished = (date) => {
      if(!date) {
        return true;
      }
      return dayjs(date).isBefore(dayjs())
    }

    const getStatusText = (date) => {
      if (isUpcoming(date)) return 'Próxima'
      if (isOngoing(date)) return 'En curso'
      return 'Finalizada'
    }

    const getStatusClass = (date) => {
      if (isUpcoming(date)) return 'upcoming'
      if (isOngoing(date)) return 'ongoing'
      return 'finished'
    }

    const getStatusTagType = (date) => {
      if (isUpcoming(date)) return 'success'
      if (isOngoing(date)) return 'warning'
      return 'info'
    }

    const getTimeUntilEvent = (date) => {
      const eventDate = dayjs(date)
      const now = dayjs()

      if (eventDate.isAfter(now)) {
        return eventDate.fromNow()
      } else if (eventDate.isSame(now, 'day')) {
        return 'Hoy'
      } else {
        return 'Finalizada'
      }
    }

    const truncateText = (text, length) => {
      return text && text.length > length ? text.substring(0, length) + '...' : text
    }

    const handleAction = async (command, convocation) => {
      switch (command) {
      case 'view':
        router.push(`/convocations/${convocation.id}`)
        break
      case 'edit':
        router.push(`/convocations/${convocation.id}/edit`)
        break
      case 'resend':
        await handleResend(convocation)
        break
      case 'delete':
        await handleDelete(convocation)
        break
      }
    }

    const handleResend = async (convocation) => {
      try {
        await ElMessageBox.confirm(
          `¿Reenviar la convocatoria "${convocation.title}" a todos los jugadores?`,
          'Confirmar reenvío',
          {
            confirmButtonText: 'Reenviar',
            cancelButtonText: 'Cancelar',
            type: 'info'
          }
        )

        ElMessage.success('Convocatoria reenviada exitosamente')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error reenviando convocatoria')
        }
      }
    }

    const handleDelete = async (convocation) => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar la convocatoria "${convocation.title}"?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/convocations/${convocation.id}`)
        ElMessage.success('Convocatoria eliminada exitosamente')
        fetchConvocations()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando convocatoria')
        }
      }
    }

    onMounted(() => {
      fetchConvocations()
    })

    return {
      loading,
      convocations,
      viewMode,
      filters,
      pagination,
      canCreate,
      canUpdate,
      canDelete,
      upcomingCount,
      ongoingCount,
      finishedCount,
      getPercentage,
      fetchConvocations,
      handleSearch,
      clearFilters,
      formatDate,
      formatDateTime,
      formatDateRelative,
      isUpcoming,
      isOngoing,
      isFinished,
      getStatusText,
      getStatusClass,
      getStatusTagType,
      getTimeUntilEvent,
      truncateText,
      handleAction
    }
  }
}
</script>

<style scoped>
.convocation-list-container {
  max-width: 1800px;
  margin: 0 auto;
}

.convocation-header {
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

.filter-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-select {
  min-width: 150px;
}

.status-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.status-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.status-select :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-icon {
  font-size: 1rem;
}

.option-icon.upcoming {
  color: #059669;
}

.option-icon.ongoing {
  color: #d97706;
}

.option-icon.finished {
  color: #6b7280;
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

.stat-card.upcoming::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.ongoing::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.finished::before {
  background: linear-gradient(90deg, #6b7280, #4b5563);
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

.stat-card.upcoming .stat-icon-container {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-card.ongoing .stat-icon-container {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-card.finished .stat-icon-container {
  background: linear-gradient(135deg, #6b7280, #4b5563);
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

.stat-percentage {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 600;
}

.convocations-section {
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

.el-button-group {
  display: flex;
  gap: 4px;
}

.convocations-content {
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

.convocations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
  padding: 1.5rem;
}

.convocation-card {
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 1rem;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.convocation-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.convocation-card:hover {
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

.convocation-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.convocation-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.convocation-icon.upcoming {
  background: linear-gradient(135deg, #10b981, #059669);
}

.convocation-icon.ongoing {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.convocation-icon.finished {
  background: linear-gradient(135deg, #6b7280, #4b5563);
}

.convocation-details {
  flex: 1;
  min-width: 0;
}

.convocation-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.convocation-meta {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.status-tag {
  font-size: 0.75rem;
  font-weight: 500;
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

.event-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.detail-icon {
  color: var(--wine-600);
  font-size: 1rem;
  flex-shrink: 0;
}

.detail-text {
  font-size: 0.875rem;
  color: var(--warm-gray-700);
}

.convocation-description {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  line-height: 1.4;
  background: var(--warm-gray-50);
  padding: 0.75rem;
  border-radius: 0.5rem;
  border-left: 3px solid var(--wine-500);
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid var(--warm-gray-200);
}

.creation-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.created-by {
  font-size: 0.75rem;
  color: var(--warm-gray-600);
  font-weight: 500;
}

.created-date {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.time-until {
  text-align: right;
}

.time-text {
  font-size: 0.75rem;
  color: var(--wine-600);
  font-weight: 600;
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

.convocation-info-table {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.convocation-icon-small {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.convocation-icon-small.upcoming {
  background: linear-gradient(135deg, #10b981, #059669);
}

.convocation-icon-small.ongoing {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.convocation-icon-small.finished {
  background: linear-gradient(135deg, #6b7280, #4b5563);
}

.convocation-details-table {
  flex: 1;
  min-width: 0;
}

.convocation-title-table {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.convocation-description-table {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.date-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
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

.location-text {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
}

.no-location {
  font-size: 0.875rem;
  color: var(--warm-gray-400);
  font-style: italic;
}

.players-count {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.players-icon {
  color: var(--wine-600);
  font-size: 0.875rem;
}

.count-text {
  font-weight: 600;
  color: var(--warm-gray-900);
}

.creator-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.creator-name {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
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
    flex-direction: row;
    align-items: stretch;
  }

  .filter-controls {
    justify-content: space-between;
    flex-wrap: wrap;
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

  .convocations-grid {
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

  .convocation-card {
    padding: 1rem;
  }
}
</style>
