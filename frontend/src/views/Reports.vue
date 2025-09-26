<template>
  <div class="reports-container">
    <!-- Header -->
    <div class="reports-header">
      <div class="header-content">
        <h1 class="page-title">Reportes y Estadísticas</h1>
        <p class="page-subtitle">Análisis detallado del sistema de gestión</p>
      </div>
    </div>

    <!-- Filtros globales -->
    <div class="filters-section">
      <div class="filters-content">
        <div class="filters-left">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="a"
            start-placeholder="Fecha inicio"
            end-placeholder="Fecha fin"
            @change="updateReports"
            class="date-picker"
          />

          <el-select
            v-model="selectedTeam"
            placeholder="Filtrar por equipo"
            clearable
            @change="updateReports"
            class="team-select"
          >
            <el-option
              v-for="team in teams"
              :key="team.id"
              :label="`${team.name} (${team.category})`"
              :value="team.id"
            />
          </el-select>
        </div>

        <div class="filters-actions">
          <el-button @click="exportAllReports" :loading="exporting" class="export-btn">
            <el-icon><Download /></el-icon>
            Exportar Todo
          </el-button>
          <el-button type="primary" @click="updateReports" :loading="loading" class="refresh-btn">
            <el-icon><Refresh /></el-icon>
            Actualizar
          </el-button>
        </div>
      </div>
    </div>

    <!-- Métricas principales -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-content">
          <div class="metric-icon-container players">
            <el-icon class="metric-icon"><User /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ metrics.totalPlayers }}</div>
            <div class="metric-label">Jugadores Totales</div>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-content">
          <div class="metric-icon-container teams">
            <el-icon class="metric-icon"><UserFilled /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ metrics.activeTeams }}</div>
            <div class="metric-label">Equipos Activos</div>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-content">
          <div class="metric-icon-container documents">
            <el-icon class="metric-icon"><Document /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ metrics.totalDocuments }}</div>
            <div class="metric-label">Documentos</div>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-content">
          <div class="metric-icon-container warning">
            <el-icon class="metric-icon"><Warning /></el-icon>
          </div>
          <div class="metric-info">
            <div class="metric-value">{{ metrics.expiringDocuments }}</div>
            <div class="metric-label">Por Vencer</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Gráficos y reportes -->
    <div class="charts-grid">
      <!-- Distribución por equipos -->
      <div class="chart-card">
        <div class="chart-header">
          <h3 class="chart-title">Distribución de Jugadores por Equipo</h3>
          <el-button size="small" @click="exportChart('players-by-team')" class="export-chart-btn">
            <el-icon><Download /></el-icon>
          </el-button>
        </div>

        <div v-loading="loading" class="chart-content">
          <div v-if="playersByTeam.length === 0" class="empty-state">
            <el-icon class="empty-icon"><DataAnalysis /></el-icon>
            <div class="empty-title">No hay datos disponibles</div>
          </div>
          <div v-else class="team-distribution">
            <div
              v-for="team in playersByTeam"
              :key="team.name"
              class="team-item"
            >
              <div class="team-info">
                <div class="team-avatar">
                  {{ team.name.charAt(0).toUpperCase() }}
                </div>
                <div class="team-details">
                  <div class="team-name">{{ team.name }}</div>
                  <div class="team-meta">{{ team.category }} • {{ team.gender }}</div>
                </div>
              </div>
              <div class="team-progress">
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    :style="{ width: `${(team.player_count / maxPlayersInTeam) * 100}%` }"
                  ></div>
                </div>
                <span class="team-count">{{ team.player_count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Documentos por tipo -->
      <div class="chart-card">
        <div class="chart-header">
          <h3 class="chart-title">Documentos por Tipo</h3>
          <el-button size="small" @click="exportChart('documents-by-type')" class="export-chart-btn">
            <el-icon><Download /></el-icon>
          </el-button>
        </div>

        <div v-loading="loading" class="chart-content">
          <div v-if="documentsByType.length === 0" class="empty-state">
            <el-icon class="empty-icon"><Document /></el-icon>
            <div class="empty-title">No hay datos disponibles</div>
          </div>
          <div v-else class="document-distribution">
            <div
              v-for="doc in documentsByType"
              :key="doc.name"
              class="document-item"
            >
              <div class="document-info">
                <el-icon class="document-icon"><Document /></el-icon>
                <span class="document-name">{{ doc.name }}</span>
              </div>
              <div class="document-progress">
                <div class="progress-bar">
                  <div
                    class="progress-fill documents"
                    :style="{ width: `${(doc.count / maxDocuments) * 100}%` }"
                  ></div>
                </div>
                <span class="document-count">{{ doc.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Reportes detallados -->
    <div class="reports-grid">
      <!-- Estado de documentos -->
      <div class="report-card">
        <div class="report-header">
          <h3 class="report-title">Estado de Documentos</h3>
          <el-button size="small" @click="exportReport('document-status')" class="export-report-btn">
            <el-icon><Download /></el-icon>
          </el-button>
        </div>

        <div class="document-status">
          <div class="status-item valid">
            <div class="status-indicator"></div>
            <div class="status-content">
              <span class="status-label">Documentos Válidos</span>
              <span class="status-value">{{ documentStatus.valid }}</span>
            </div>
          </div>

          <div class="status-item warning">
            <div class="status-indicator"></div>
            <div class="status-content">
              <span class="status-label">Por Vencer (30 días)</span>
              <span class="status-value">{{ documentStatus.expiring }}</span>
            </div>
          </div>

          <div class="status-item danger">
            <div class="status-indicator"></div>
            <div class="status-content">
              <span class="status-label">Vencidos</span>
              <span class="status-value">{{ documentStatus.expired }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Actividad reciente -->
      <div class="report-card">
        <div class="report-header">
          <h3 class="report-title">Actividad Reciente</h3>
          <el-button size="small" @click="exportReport('recent-activity')" class="export-report-btn">
            <el-icon><Download /></el-icon>
          </el-button>
        </div>

        <div v-loading="loading" class="activity-content">
          <div v-if="recentActivity.length === 0" class="empty-state">
            <el-icon class="empty-icon"><Clock /></el-icon>
            <div class="empty-title">No hay actividad reciente</div>
          </div>
          <div v-else class="activity-list">
            <div
              v-for="activity in recentActivity"
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-icon-container">
                <div class="activity-icon" :class="getActivityIconClass(activity.type)">
                  <el-icon size="14">
                    <UserFilled v-if="activity.type === 'player_created'" />
                    <Document v-else-if="activity.type === 'document_uploaded'" />
                    <Message v-else-if="activity.type === 'convocation_created'" />
                    <Setting v-else />
                  </el-icon>
                </div>
              </div>
              <div class="activity-details">
                <div class="activity-description">{{ activity.description }}</div>
                <div class="activity-timestamp">{{ formatDate(activity.timestamp) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de jugadores con documentos faltantes -->
    <div class="missing-docs-section">
      <div class="section-header">
        <h3 class="section-title">Jugadores con Documentos Vencidos o Faltantes</h3>
        <el-button @click="exportReport('missing-documents')" class="export-section-btn">
          <el-icon><Download /></el-icon>
          Exportar
        </el-button>
      </div>

      <div v-loading="loading" class="missing-docs-content">
        <div v-if="playersWithMissingDocs.length === 0" class="empty-state large">
          <el-icon class="empty-icon large"><Check /></el-icon>
          <div class="empty-title">¡Excelente!</div>
          <div class="empty-description">Todos los jugadores tienen sus documentos completos</div>
        </div>

        <div v-else class="missing-docs-table">
          <div class="table-container">
            <table class="data-table">
              <thead class="table-header">
                <tr>
                  <th class="table-header-cell">Jugador</th>
                  <th class="table-header-cell">Equipo</th>
                  <th class="table-header-cell">Documentos Vencidos o Faltantes</th>
                  <th class="table-header-cell">Acciones</th>
                </tr>
              </thead>
              <tbody class="table-body">
                <tr v-for="player in playersWithMissingDocs" :key="player.id" class="table-row">
                  <td class="table-cell">
                    <div class="player-info">
                      <el-avatar :size="32" :src="player.photo_url" class="player-avatar">
                        {{ player.first_name[0] }}{{ player.last_name[0] }}
                      </el-avatar>
                      <div class="player-details">
                        <div class="player-name">{{ player.first_name }} {{ player.last_name }}</div>
                        <div class="player-email">{{ player.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-tag v-if="player.team_name" type="success" class="team-tag">
                      {{ player.team_name }}
                    </el-tag>
                    <span v-else class="no-team">Sin equipo</span>
                  </td>
                  <td class="table-cell">
                    <div class="missing-docs">
                      <el-tag
                        v-for="doc in player.missing_documents"
                        :key="doc"
                        type="warning"
                        size="small"
                        class="missing-doc-tag"
                      >
                        {{ doc }}
                      </el-tag>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-button size="small" @click="viewPlayer(player.id)" class="view-player-btn !block mx-auto">
                      <el-icon><View /></el-icon>
                      Ver Jugador
                    </el-button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Download,
  Refresh,
  User,
  UserFilled,
  Document,
  Warning,
  TrendCharts,
  Minus,
  DataAnalysis,
  Clock,
  Check,
  Message,
  Setting,
  View
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'

export default {
  name: 'Reports',
  components: {
    Download,
    Refresh,
    User,
    UserFilled,
    Document,
    Warning,
    TrendCharts,
    Minus,
    DataAnalysis,
    Clock,
    Check,
    Message,
    Setting,
    View
  },
  setup () {
    const router = useRouter()

    const loading = ref(false)
    const exporting = ref(false)
    const dateRange = ref([])
    const selectedTeam = ref(null)
    const teams = ref([])

    const metrics = reactive({
      totalPlayers: 0,
      activeTeams: 0,
      totalDocuments: 0,
      expiringDocuments: 0
    })

    const playersByTeam = ref([])
    const documentsByType = ref([])
    const documentStatus = reactive({
      valid: 0,
      expiring: 0,
      expired: 0
    })
    const recentActivity = ref([])
    const playersWithMissingDocs = ref([])

    const maxPlayersInTeam = computed(() => {
      return Math.max(...playersByTeam.value.map(team => team.player_count), 1)
    })

    const maxDocuments = computed(() => {
      return Math.max(...documentsByType.value.map(doc => doc.count), 1)
    })

    const fetchReportsData = async () => {
      try {
        loading.value = true

        // Obtener datos del dashboard
        const dashboardResponse = await api.get('/dashboard/stats')
        Object.assign(metrics, dashboardResponse.data.stats)
        playersByTeam.value = dashboardResponse.data.playersByTeam
        documentsByType.value = dashboardResponse.data.documentsByType

        // Obtener actividad reciente
        const activityResponse = await api.get('/dashboard/recent-activity?limit=10')
        recentActivity.value = activityResponse.data

        // Obtener documentos próximos a vencer
        const expiringResponse = await api.get('/documents/expiring?days=30')
        const expiringDocs = expiringResponse.data

        // Calcular estado de documentos
        documentStatus.expiring = expiringDocs.filter(doc => doc.days_until_expiration > 0).length
        documentStatus.expired = expiringDocs.filter(doc => doc.days_until_expiration <= 0).length
        documentStatus.valid = metrics.totalDocuments - documentStatus.expiring - documentStatus.expired

        // Simular jugadores con documentos faltantes
        await fetchPlayersWithMissingDocs()
      } catch (error) {
        ElMessage.error('Error cargando datos de reportes')
      } finally {
        loading.value = false
      }
    }

    const fetchTeams = async () => {
      try {
        const response = await api.get('/teams')
        teams.value = response.data.teams
      } catch (error) {
        console.error('Error cargando equipos:', error)
      }
    }

    const fetchPlayersWithMissingDocs = async () => {
      try {
        loading.value = true
        const params = {
          teamId: selectedTeam.value
        }

        const response = await api.get('/players/missing-documents', { params })
        playersWithMissingDocs.value = response.data.players
      } catch (error) {
        console.error('Error obteniendo jugadores con documentos faltantes:', error)
        ElMessage.error('Error al cargar jugadores con documentos faltantes')
      } finally {
        loading.value = false
      }
    }

    const updateReports = () => {
      fetchReportsData()
      fetchPlayersWithMissingDocs()
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const getActivityIconClass = (type) => {
      const classes = {
        player_created: 'activity-icon-blue',
        document_uploaded: 'activity-icon-amber',
        convocation_created: 'activity-icon-emerald'
      }
      return classes[type] || 'activity-icon-gray'
    }

    const viewPlayer = (playerId) => {
      router.push(`/players/${playerId}`)
    }

    const exportChart = (chartType) => {
      ElMessage.success(`Exportando gráfico: ${chartType}`)
    }

    const exportReport = (reportType) => {
      ElMessage.success(`Exportando reporte: ${reportType}`)
    }

    const exportAllReports = async () => {
      try {
        exporting.value = true
        await new Promise(resolve => setTimeout(resolve, 2000))
        ElMessage.success('Todos los reportes exportados exitosamente')
      } catch (error) {
        ElMessage.error('Error exportando reportes')
      } finally {
        exporting.value = false
      }
    }

    onMounted(() => {
      fetchReportsData()
      fetchTeams()
      fetchPlayersWithMissingDocs()
    })

    return {
      loading,
      exporting,
      dateRange,
      selectedTeam,
      teams,
      metrics,
      playersByTeam,
      documentsByType,
      documentStatus,
      recentActivity,
      playersWithMissingDocs,
      maxPlayersInTeam,
      maxDocuments,
      updateReports,
      formatDate,
      getActivityIconClass,
      viewPlayer,
      exportChart,
      exportReport,
      exportAllReports
    }
  }
}
</script>

<style scoped>
.reports-container {
  max-width: 1800px;
  margin: 0 auto;
}

.reports-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.header-content {
  text-align: center;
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

.filters-left {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.filters-actions {
  display: flex;
  gap: 0.75rem;
}

.export-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.export-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
}

.refresh-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.refresh-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.metric-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.metric-content {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.metric-icon-container {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.metric-icon-container.players {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
}

.metric-icon-container.teams {
  background: linear-gradient(135deg, #10b981, #059669);
}

.metric-icon-container.documents {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.metric-icon-container.warning {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.metric-icon {
  color: white;
  font-size: 1.5rem;
}

.metric-info {
  flex: 1;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  line-height: 1;
}

.metric-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin-top: 0.25rem;
  font-weight: 500;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.metric-trend.positive {
  color: #059669;
}

.metric-trend.negative {
  color: #dc2626;
}

.metric-trend.neutral {
  color: var(--warm-gray-500);
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-card, .report-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.chart-header, .report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.5rem 0;
  margin-bottom: 1.5rem;
}

.chart-title, .report-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.export-chart-btn, .export-report-btn {
  color: var(--wine-600);
  border-color: var(--wine-200);
}

.export-chart-btn:hover, .export-report-btn:hover {
  color: var(--wine-700);
  border-color: var(--wine-300);
  background: var(--wine-50);
}

.chart-content {
  padding: 0 1.5rem 1.5rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.empty-state.large {
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 3rem;
  color: var(--warm-gray-300);
  margin-bottom: 1rem;
}

.empty-icon.large {
  font-size: 4rem;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
}

.team-distribution, .document-distribution {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.team-item, .document-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.team-item:hover, .document-item:hover {
  background: var(--wine-50);
  transform: translateX(4px);
}

.team-info, .document-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.team-avatar {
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
}

.document-icon {
  color: var(--wine-600);
  font-size: 1.25rem;
}

.team-details {
  flex: 1;
}

.team-name, .document-name {
  font-weight: 600;
  color: var(--warm-gray-900);
  font-size: 0.875rem;
  line-height: 1.2;
}

.team-meta {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.team-progress, .document-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.progress-bar {
  width: 5rem;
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

.progress-fill.documents {
  background: linear-gradient(90deg, #10b981, #059669);
}

.team-count, .document-count {
  font-weight: 700;
  color: var(--wine-700);
  font-size: 0.875rem;
  min-width: 2rem;
  text-align: right;
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.document-status {
  padding: 0 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.status-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 0.75rem;
  gap: 1rem;
}

.status-item.valid {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}

.status-item.warning {
  background: #fffbeb;
  border: 1px solid #fde68a;
}

.status-item.danger {
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.status-indicator {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-item.valid .status-indicator {
  background: #22c55e;
}

.status-item.warning .status-indicator {
  background: #f59e0b;
}

.status-item.danger .status-indicator {
  background: #ef4444;
}

.status-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
}

.status-label {
  font-weight: 500;
  color: var(--warm-gray-700);
}

.status-value {
  font-weight: 700;
  font-size: 1.125rem;
}

.status-item.valid .status-value {
  color: #16a34a;
}

.status-item.warning .status-value {
  color: #d97706;
}

.status-item.danger .status-value {
  color: #dc2626;
}

.activity-content {
  padding: 0 1.5rem 1.5rem;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--warm-gray-50);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.activity-item:hover {
  background: var(--wine-50);
}

.activity-icon-container {
  flex-shrink: 0;
  margin-top: 0.125rem;
}

.activity-icon {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-icon-blue {
  background: #dbeafe;
  color: #1d4ed8;
}

.activity-icon-amber {
  background: #fef3c7;
  color: #d97706;
}

.activity-icon-emerald {
  background: #d1fae5;
  color: #059669;
}

.activity-icon-gray {
  background: var(--warm-gray-200);
  color: var(--warm-gray-600);
}

.activity-details {
  flex: 1;
  min-width: 0;
}

.activity-description {
  font-size: 0.875rem;
  color: var(--warm-gray-800);
  line-height: 1.4;
}

.activity-timestamp {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.missing-docs-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.export-section-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
}

.missing-docs-content {
  padding: 1.5rem;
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
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  color: var(--warm-gray-800);
  border-bottom: 1px solid var(--warm-gray-200);
}

.table-body {
  background: white;
}

.table-row {
  transition: background-color 0.2s ease;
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
  text-align: center;
}

.player-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.player-details {
  flex: 1;
}

.player-name {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.player-email {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.team-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  margin: auto;
  display: flex;
  width: fit-content;
}

.no-team {
  color: var(--warm-gray-400);
  font-style: italic;
}

.missing-docs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.missing-doc-tag {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
}

.view-player-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.5rem;
}

.view-player-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
}

@media (max-width: 768px) {
  .filters-content {
    flex-direction: column;
    align-items: stretch;
    display: block;
  }

  .filters-left {
    flex-direction: row;
    margin-bottom: 12px;
  }

  .filters-actions {
    justify-content: space-between;
  }

  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .charts-grid, .reports-grid {
    grid-template-columns: 1fr;
  }

  .missing-docs-table {
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }

  .metric-card {
    padding: 1rem;
  }

  .metric-value {
    font-size: 1.5rem;
  }
}

.table-cell {
  justify-content: center;
}
</style>
