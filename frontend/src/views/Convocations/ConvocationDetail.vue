<template>
  <div v-loading="loading" class="convocation-detail-container">
    <div v-if="convocation">
      <!-- Header -->
      <div class="convocation-detail-header">
        <div class="header-navigation">
          <el-button @click="$router.back()" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            Volver
          </el-button>
        </div>

        <div class="header-content">
          <div class="convocation-main-info">
            <div class="convocation-icon-large" :class="getStatusClass(convocation.event_date)">
              <el-icon>
                <Clock v-if="isUpcoming(convocation.event_date)" />
                <Timer v-else-if="isOngoing(convocation.event_date)" />
                <Check v-else />
              </el-icon>
            </div>
            <div class="convocation-title-section">
              <h1 class="page-title">{{ convocation.title }}</h1>
              <div class="convocation-badges">
                <el-tag
                  :type="getStatusTagType(convocation.event_date)"
                  class="status-badge"
                >
                  {{ getStatusText(convocation.event_date) }}
                </el-tag>
                <div class="event-time">{{ formatDateTime(convocation.event_date) }}</div>
              </div>
            </div>
          </div>

          <div class="header-actions">
            <el-button v-if="canUpdate" @click="editConvocation" class="edit-btn">
              <el-icon><Edit /></el-icon>
              Editar
            </el-button>
            <el-button v-if="canCreate" @click="resendConvocation" class="resend-btn">
              <el-icon><Message /></el-icon>
              Reenviar
            </el-button>
            <el-button v-if="canDelete" @click="handleDelete" class="delete-btn">
              <el-icon><Delete /></el-icon>
              Eliminar
            </el-button>
          </div>
        </div>
      </div>

      <!-- Información de la convocatoria -->
      <div class="convocation-content">
        <div class="content-grid">
          <!-- Detalles principales -->
          <div class="main-content">
            <div class="info-card">
              <div class="card-header">
                <h3 class="card-title">Detalles del Evento</h3>
                <el-icon class="card-icon"><InfoFilled /></el-icon>
              </div>

              <div class="info-grid">
                <div class="info-item">
                  <label class="info-label">Fecha y Hora</label>
                  <div class="info-value">{{ formatDate(convocation.start_date) }} - {{ formatDate(convocation.end_date) }}</div>
                </div>
                <div class="info-item">
                  <label class="info-label">Hora de la convocatoria</label>
                  <div class="info-value">{{ formatTime(convocation.convocation_time) }}</div>
                </div>
                <div v-if="convocation.location" class="info-item">
                  <label class="info-label">Ubicación</label>
                  <div class="info-value">{{ convocation.location || 'No especificada' }}</div>
                </div>
                <div class="info-item">
                  <label class="info-label">Creado por</label>
                  <div class="info-value">
                    {{ convocation.created_by_name }} {{ convocation.created_by_lastname }}
                  </div>
                </div>
                <div v-if="false" class="info-item">
                  <label class="info-label">Fecha de Creación</label>
                  <div class="info-value">{{ formatDate(convocation.created_at) }}</div>
                </div>
                <div v-if="convocation.convocation_type" class="info-item">
                  <label class="info-label">Tipo de Convocatoria</label>
                  <div class="info-value">{{ convocation.convocation_type === 'nacional' ? 'Nacional' : 'Internacional' }}</div>
                </div>

                <div v-if="convocation.gender" class="info-item">
                  <label class="info-label">Género</label>
                  <div class="info-value">{{ convocation.gender === 'masculino' ? 'Masculino' : 'Femenino' }}</div>
                </div>

                <div v-if="convocation.category" class="info-item">
                  <label class="info-label">Categoría</label>
                  <div class="info-value">{{ convocation.category.name }}</div>
                </div>

                <div v-if="convocation.country" class="info-item">
                  <label class="info-label">País</label>
                  <div class="info-value">{{ convocation.country }}</div>
                </div>

                <div v-if="convocation.city" class="info-item">
                  <label class="info-label">Ciudad</label>
                  <div class="info-value">{{ convocation.city }}</div>
                </div>
              </div>

              <div v-if="convocation.description" class="description-section">
                <label class="info-label">Descripción</label>
                <div class="description-content">{{ convocation.description }}</div>
              </div>

              <div v-if="convocation.attachment_path">
                <button class="rounded bg-emerald-500 mx-auto block text-white px-2 py-2 cursor-pointer mb-2 w-fit hover:opacity-90" @click="downloadDocument(convocation)">
                  <el-icon><Download /></el-icon>
                  Descargar Archivo PDF
                </button>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="sidebar-content">
            <!-- Estadísticas -->
            <div class="stats-card">
              <div class="card-header">
                <h4 class="card-title">Estadísticas</h4>
                <el-icon class="card-icon"><DataAnalysis /></el-icon>
              </div>

              <div class="stats-list">
                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Total Convocados</span>
                    <span class="stat-value">{{ convocation.players?.length || 0 }}</span>
                  </div>
                  <div class="stat-icon-container total">
                    <el-icon class="stat-icon"><User /></el-icon>
                  </div>
                </div>

                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Confirmados</span>
                    <span class="stat-value confirmed">{{ confirmedPlayers.length }}</span>
                  </div>
                  <div class="stat-icon-container confirmed">
                    <el-icon class="stat-icon"><Check /></el-icon>
                  </div>
                </div>

                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Pendientes</span>
                    <span class="stat-value pending">{{ pendingPlayers.length }}</span>
                  </div>
                  <div class="stat-icon-container pending">
                    <el-icon class="stat-icon"><Clock /></el-icon>
                  </div>
                </div>

                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Rechazados</span>
                    <span class="stat-value declined">{{ declinedPlayers.length }}</span>
                  </div>
                  <div class="stat-icon-container declined">
                    <el-icon class="stat-icon"><Close /></el-icon>
                  </div>
                </div>
              </div>
            </div>

            <!-- Estado del evento -->
            <div class="status-card">
              <div class="card-header">
                <h4 class="card-title">Estado del Evento</h4>
                <el-icon class="card-icon"><Calendar /></el-icon>
              </div>

              <div class="status-content">
                <div class="status-indicator" :class="getStatusClass(convocation.event_date)">
                  <el-icon class="status-icon">
                    <Clock v-if="isUpcoming(convocation.event_date)" />
                    <Timer v-else-if="isOngoing(convocation.event_date)" />
                    <Check v-else />
                  </el-icon>
                  <span class="status-text">{{ getStatusText(convocation.event_date) }}</span>
                </div>
                <div class="time-until">
                  {{ getTimeUntilEvent(convocation.event_date) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Lista de jugadores convocados -->
        <div class="players-section">
          <div class="section-header">
            <div class="header-info">
              <h3 class="section-title">Jugadores Convocados</h3>
              <p class="section-subtitle">{{ convocation.players?.length || 0 }} jugadores registrados</p>
            </div>
            <div class="header-controls">
              <el-select
                v-model="statusFilter"
                placeholder="Filtrar por estado"
                clearable
                class="status-filter"
              >
                <el-option label="Confirmados" value="confirmed">
                  <div class="option-content">
                    <el-icon class="option-icon confirmed"><Check /></el-icon>
                    <span>Confirmados</span>
                  </div>
                </el-option>
                <el-option label="Pendientes" value="pending">
                  <div class="option-content">
                    <el-icon class="option-icon pending"><Clock /></el-icon>
                    <span>Pendientes</span>
                  </div>
                </el-option>
                <el-option label="Rechazados" value="declined">
                  <div class="option-content">
                    <el-icon class="option-icon declined"><Close /></el-icon>
                    <span>Rechazados</span>
                  </div>
                </el-option>
              </el-select>
              <el-button @click="exportPlayerList" class="export-btn">
                <el-icon><Download /></el-icon>
                Exportar Lista
              </el-button>
            </div>
          </div>

          <div class="players-content">
            <div v-if="!convocation.players || convocation.players.length === 0" class="empty-state">
              <el-icon class="empty-icon"><User /></el-icon>
              <div class="empty-title">No hay jugadores convocados</div>
              <div class="empty-description">Esta convocatoria no tiene jugadores asignados</div>
            </div>

            <div v-else class="players-table">
              <div class="table-container">
                <table class="data-table">
                  <thead class="table-header">
                    <tr>
                      <th class="table-header-cell">Jugador</th>
                      <th class="table-header-cell">Equipo</th>
                      <th class="table-header-cell">Posición</th>
                      <th class="table-header-cell">Estado</th>
                      <th class="table-header-cell">Notificado</th>
                      <th class="table-header-cell">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="table-body">
                    <tr v-for="player in filteredPlayers" :key="player.id" class="table-row">
                      <td class="table-cell">
                        <div class="player-info">
                          <el-avatar :size="40" :src="player.photo_url" class="player-avatar">
                            {{ player.first_name[0] }}{{ player.last_name[0] }}
                          </el-avatar>
                          <div class="player-details">
                            <div class="player-name">{{ player.first_name }} {{ player.last_name }}</div>
                            <div class="player-ci">{{ player.ci }}</div>
                          </div>
                        </div>
                      </td>
                      <td class="table-cell">
                        <el-tag v-if="player.team_name" type="success" size="small" class="team-tag">
                          {{ player.team_name }}
                        </el-tag>
                        <span v-else class="no-team">Sin equipo</span>
                      </td>
                      <td class="table-cell">
                        <span v-if="player.position" class="position-text">{{ player.position }}</span>
                        <span v-else class="no-position">No especificada</span>
                      </td>
                      <td class="table-cell">
                        <el-tag
                          :type="getPlayerStatusTagType(player.status)"
                          size="small"
                          class="player-status-tag"
                        >
                          <el-icon class="status-tag-icon">
                            <Check v-if="player.status === 'confirmed'" />
                            <Clock v-else-if="player.status === 'pending'" />
                            <Close v-else />
                          </el-icon>
                          {{ getStatusLabel(player.status) }}
                        </el-tag>
                      </td>
                      <td class="table-cell">
                        <div class="notification-info">
                          <div v-if="player.notified_at" class="notified">
                            <div class="notification-date">{{ formatDateTime(player.notified_at) }}</div>
                            <div class="notification-status">Notificado</div>
                          </div>
                          <div v-else class="not-notified">
                            <div class="notification-status">No notificado</div>
                          </div>
                        </div>
                      </td>
                      <td class="table-cell">
                        <div class="action-buttons">
                          <el-button
                            size="small"
                            @click="viewPlayer(player)"
                            class="action-btn view"
                          >
                            <el-icon><View /></el-icon>
                          </el-button>
                          <el-button
                            v-if="canCreate && player.status == 'pending'"
                            size="small"
                            @click="resendToPlayer(player)"
                            class="action-btn resend"
                          >
                            <el-icon><Message /></el-icon>
                          </el-button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Clock,
  Timer,
  Check,
  Edit,
  Message,
  Delete,
  InfoFilled,
  DataAnalysis,
  User,
  Close,
  Calendar,
  Download,
  View
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'ConvocationDetail',
  components: {
    ArrowLeft,
    Clock,
    Timer,
    Check,
    Edit,
    Message,
    Delete,
    InfoFilled,
    DataAnalysis,
    User,
    Close,
    Calendar,
    Download,
    View
  },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const store = useStore()

    const loading = ref(false)
    const convocation = ref(null)
    const statusFilter = ref(null)

    const convocationId = computed(() => route.params.id)
    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    const confirmedPlayers = computed(() =>
      convocation.value?.players?.filter(p => p.status === 'confirmed') || []
    )

    const pendingPlayers = computed(() =>
      convocation.value?.players?.filter(p => p.status === 'pending') || []
    )

    const declinedPlayers = computed(() =>
      convocation.value?.players?.filter(p => p.status === 'declined') || []
    )

    const filteredPlayers = computed(() => {
      if (!convocation.value?.players) return []

      let filtered = convocation.value.players

      if (statusFilter.value) {
        filtered = filtered.filter(p => p.status === statusFilter.value)
      }

      return filtered
    })

    const fetchConvocation = async () => {
      try {
        loading.value = true
        const response = await api.get(`/convocations/${convocationId.value}`)
        convocation.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando convocatoria')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateTime = (date) => {
      return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const formatTime = (time) => {
      return dayjs(time, 'HH:mm').format('hh:mm A')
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
      return dayjs(date).isBefore(dayjs())
    }

    const getStatusText = (date) => {
      if (isUpcoming(date)) return 'Próximo'
      if (isOngoing(date)) return 'En curso'
      return 'Finalizado'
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
        return 'Finalizado'
      }
    }

    const getStatusLabel = (status) => {
      const labels = {
        confirmed: 'Confirmado',
        pending: 'Pendiente',
        declined: 'Rechazado'
      }
      return labels[status] || status
    }

    const getPlayerStatusTagType = (status) => {
      const types = {
        confirmed: 'success',
        pending: 'warning',
        declined: 'danger'
      }
      return types[status] || 'info'
    }

    const editConvocation = () => {
      router.push(`/convocations/${convocationId.value}/edit`)
    }

    const resendConvocation = async () => {
      try {
        await ElMessageBox.confirm(
          '¿Reenviar la convocatoria a todos los jugadores?',
          'Confirmar reenvío',
          {
            confirmButtonText: 'Reenviar',
            cancelButtonText: 'Cancelar',
            type: 'info'
          }
        )

        const playerIds = convocation.value.players.map(p => p.player_id)
        await api.post(`/convocations/${convocationId.value}/resend`, { playerIds })

        ElMessage.success('Convocatoria reenviada')
        fetchConvocation()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error reenviando convocatoria')
        }
      }
    }

    const handleDelete = async () => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar la convocatoria "${convocation.value.title}"?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/convocations/${convocationId.value}`)
        ElMessage.success('Convocatoria eliminada exitosamente')
        router.push('/convocations')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando convocatoria')
        }
      }
    }

    const viewPlayer = (player) => {
      router.push(`/players/${player.player_id}`)
    }

    const resendToPlayer = async (player) => {
      try {
        await api.post(`/convocations/${convocationId.value}/resend`, {
          playerIds: [player.player_id]
        })

        ElMessage.success(`Convocatoria reenviada a ${player.first_name} ${player.last_name}`)
        fetchConvocation()
      } catch (error) {
        ElMessage.error('Error reenviando convocatoria')
      }
    }

    const exportPlayerList = () => {
      try {
        const data = filteredPlayers.value.map(player => ({
          Nombre: `${player.first_name} ${player.last_name}`,
          CI: player.ci,
          Equipo: player.team_name || 'Sin equipo',
          Posición: player.position || 'No especificada',
          Estado: getStatusLabel(player.status),
          Notificado: player.notified_at ? formatDateTime(player.notified_at) : 'No notificado'
        }))

        const csv = convertToCSV(data)
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `convocatoria-${convocation.value.title}-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Lista exportada exitosamente')
      } catch (error) {
        ElMessage.error('Error exportando lista')
      }
    }

    const convertToCSV = (data) => {
      if (!data.length) return ''

      const headers = Object.keys(data[0])
      const csvContent = [
        headers.join(','),
        ...data.map(row =>
          headers.map(header => {
            const value = row[header] || ''
            return `"${value.toString().replace(/"/g, '""')}"`
          }).join(',')
        )
      ].join('\n')

      return csvContent
    }

    onMounted(() => {
      fetchConvocation()
    })

    const downloadDocument = async (convocation) => {
      try {
        const response = await api.get(`/convocations/download/${convocation.id}`, {
          responseType: 'blob'
        })

        const blob = new Blob([response.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = convocation.title + '.pdf'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } catch (error) {
        ElMessage.error('Error descargando documento')
      }
    }

    return {
      loading,
      convocation,
      statusFilter,
      canCreate,
      canUpdate,
      canDelete,
      confirmedPlayers,
      pendingPlayers,
      declinedPlayers,
      filteredPlayers,
      formatDate,
      formatDateTime,
      isUpcoming,
      isOngoing,
      isFinished,
      getStatusText,
      getStatusClass,
      getStatusTagType,
      getTimeUntilEvent,
      getStatusLabel,
      getPlayerStatusTagType,
      editConvocation,
      resendConvocation,
      handleDelete,
      viewPlayer,
      resendToPlayer,
      exportPlayerList,
      downloadDocument,
      formatTime
    }
  }
}
</script>

<style scoped>
.convocation-detail-container {
  max-width: 1600px;
  margin: 0 auto;
}

.convocation-detail-header {
  margin-bottom: 2rem;
}

.header-navigation {
  margin-bottom: 1rem;
}

.back-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
}

.header-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.convocation-main-info {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex: 1;
}

.convocation-icon-large {
  width: 5rem;
  height: 5rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.convocation-icon-large.upcoming {
  background: linear-gradient(135deg, #10b981, #059669);
}

.convocation-icon-large.ongoing {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.convocation-icon-large.finished {
  background: linear-gradient(135deg, #6b7280, #4b5563);
}

.convocation-title-section {
  flex: 1;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.75rem;
  line-height: 1.2;
}

.convocation-badges {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.status-badge {
  font-weight: 500;
}

.event-time {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.edit-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.resend-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.resend-btn:hover {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
}

.delete-btn {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  transform: translateY(-1px);
}

.convocation-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.main-content {
  display: flex;
  flex-direction: column;
}

.info-card, .stats-card, .status-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.card-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.card-icon {
  color: var(--wine-600);
  font-size: 1.25rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  padding: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.info-value {
  font-size: 0.9375rem;
  color: var(--warm-gray-900);
  font-weight: 500;
}

.description-section {
  padding: 0 1.5rem 1.5rem;
  border-top: 1px solid var(--warm-gray-200);
  margin-top: 1rem;
  padding-top: 1.5rem;
}

.description-content {
  font-size: 0.9375rem;
  color: var(--warm-gray-700);
  line-height: 1.6;
  background: var(--warm-gray-50);
  padding: 1rem;
  border-radius: 0.5rem;
  border-left: 3px solid var(--wine-500);
  white-space: pre-wrap;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stats-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: var(--wine-50);
  transform: translateX(4px);
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  font-weight: 500;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--warm-gray-900);
}

.stat-value.confirmed {
  color: #059669;
}

.stat-value.pending {
  color: #d97706;
}

.stat-value.declined {
  color: #dc2626;
}

.stat-icon-container {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-container.total {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
}

.stat-icon-container.confirmed {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon-container.pending {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-icon-container.declined {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.stat-icon {
  color: white;
  font-size: 1.125rem;
}

.status-content {
  padding: 1.5rem;
  text-align: center;
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.status-indicator.upcoming {
  background: linear-gradient(135deg, #ecfdf5, #d1fae5);
  color: #059669;
  border: 1px solid #bbf7d0;
}

.status-indicator.ongoing {
  background: linear-gradient(135deg, #fffbeb, #fef3c7);
  color: #d97706;
  border: 1px solid #fde68a;
}

.status-indicator.finished {
  background: linear-gradient(135deg, #f9fafb, #f3f4f6);
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.status-icon {
  font-size: 1.125rem;
}

.status-text {
  font-size: 1rem;
}

.time-until {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 500;
}

.players-section {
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

.header-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.status-filter {
  min-width: 200px;
}

.status-filter :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.status-filter :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.status-filter :deep(.el-input__wrapper.is-focus) {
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

.option-icon.confirmed {
  color: #059669;
}

.option-icon.pending {
  color: #d97706;
}

.option-icon.declined {
  color: #dc2626;
}

.export-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.export-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.players-content {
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

.player-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.player-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.player-details {
  flex: 1;
  min-width: 0;
}

.player-name {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.player-ci {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
  font-family: monospace;
}

.team-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
}

.no-team {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
}

.position-text {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
}

.no-position {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
}

.player-status-tag {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 500;
}

.status-tag-icon {
  font-size: 0.75rem;
}

.notification-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.notified {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.notification-date {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
  font-weight: 500;
}

.notification-status {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.not-notified .notification-status {
  color: #dc2626;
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

.action-btn.resend {
  background: #fef3c7;
  border: 1px solid #fde68a;
  color: #d97706;
}

.action-btn.resend:hover {
  background: #d97706;
  color: white;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .sidebar-content {
    order: -1;
  }

  .stats-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1.5rem;
  }

  .convocation-main-info {
    flex-direction: column;
    text-align: center;
  }

  .header-actions {
    justify-content: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .section-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .header-controls {
    justify-content: space-between;
    flex-wrap: wrap;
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
  .convocation-icon-large {
    width: 4rem;
    height: 4rem;
    font-size: 1.5rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .stats-list {
    grid-template-columns: 1fr;
  }
}
</style>
