<template>
  <div class="dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <h1 class="dashboard-title">Inicio</h1>
      <p class="dashboard-subtitle">Resumen general del sistema</p>
    </div>

    <!-- Tarjetas de estadísticas -->
    <div class="stats-grid">
      <div class="stat-card cursor-pointer" @click="$router.push('/players')">
        <div class="stat-content">
          <div class="stat-icon-container bg-gradient-to-br from-blue-500 to-blue-600">
            <el-icon class="text-white" size="24"><User /></el-icon>
          </div>
          <div class="stat-text">
            <div class="stat-value">{{ stats.totalPlayers }}</div>
            <div class="stat-label">Jugadores Activos</div>
          </div>
        </div>
      </div>

      <div class="stat-card cursor-pointer" @click="$router.push('/teams')">
        <div class="stat-content">
          <div class="stat-icon-container bg-gradient-to-br from-emerald-500 to-emerald-600">
            <el-icon class="text-white" size="24"><UserFilled /></el-icon>
          </div>
          <div class="stat-text">
            <div class="stat-value">{{ stats.totalTeams }}</div>
            <div class="stat-label">Equipos</div>
          </div>
        </div>
      </div>

      <div class="stat-card cursor-pointer" @click="$router.push('/documents')">
        <div class="stat-content">
          <div class="stat-icon-container bg-gradient-to-br from-amber-500 to-amber-600">
            <el-icon class="text-white" size="24"><Document /></el-icon>
          </div>
          <div class="stat-text">
            <div class="stat-value">{{ stats.totalDocuments }}</div>
            <div class="stat-label">Documentos</div>
          </div>
        </div>
      </div>

      <div class="stat-card cursor-pointer" @click="$router.push('/documents/expiring')">
        <div class="stat-content">
          <div class="stat-icon-container bg-gradient-to-br from-red-500 to-red-600">
            <el-icon class="text-white" size="24"><Warning /></el-icon>
          </div>
          <div class="stat-text">
            <div class="stat-value">{{ stats.expiringSoon }}</div>
            <div class="stat-label">Por Vencer</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Gráficos y tablas -->
    <div class="data-grid">
      <div class="data-card">
        <div class="card-header">
          <h3 class="card-title">Jugadores por Equipo</h3>
          <el-button v-if="false" type="text" size="small" class="view-all-btn">
            Ver todos
            <el-icon class="ml-1"><ArrowRight /></el-icon>
          </el-button>
        </div>

        <div v-if="playersByTeam.length === 0" class="empty-state">
          <el-icon class="empty-icon"><User /></el-icon>
          <div class="empty-title">No hay datos disponibles</div>
          <div class="empty-subtitle">Los equipos aparecerán aquí cuando se agreguen jugadores</div>
        </div>

        <div v-else class="team-list">
          <div
            v-for="team in playersByTeam.slice(0, 5)"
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
            <div class="team-stats">
              <div class="team-count">{{ team.player_count }}</div>
              <div class="team-count-label">jugadores</div>
            </div>
          </div>
        </div>
      </div>

      <div class="data-card">
        <div class="card-header">
          <h3 class="card-title">Documentos por Tipo</h3>
          <el-button v-if="false" type="text" size="small" class="view-all-btn">
            Ver todos
            <el-icon class="ml-1"><ArrowRight /></el-icon>
          </el-button>
        </div>

        <div v-if="documentsByType.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <div class="empty-title">No hay documentos</div>
          <div class="empty-subtitle">Los documentos aparecerán aquí cuando se suban</div>
        </div>

        <div v-else class="document-list">
          <div
            v-for="doc in documentsByType.slice(0, 6)"
            :key="doc.name"
            class="document-item"
          >
            <div class="document-info">
              <div class="document-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="document-name">{{ doc.name }}</div>
            </div>
            <div class="document-count">{{ doc.count }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Actividad reciente -->
    <div class="activity-card">
      <div class="card-header">
        <h3 class="card-title">Actividad Reciente</h3>
        <el-button v-if="false" type="text" size="small" class="view-all-btn">
          Ver todas
          <el-icon class="ml-1"><ArrowRight /></el-icon>
        </el-button>
      </div>

      <div v-loading="loadingActivity" class="activity-content">
        <div v-if="recentActivity.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Clock /></el-icon>
          <div class="empty-title">No hay actividad reciente</div>
          <div class="empty-subtitle">Las actividades aparecerán aquí cuando ocurran eventos</div>
        </div>

        <div v-else class="activity-list">
          <div
            v-for="activity in recentActivity.slice(0, 8)"
            :key="activity.timestamp"
            class="activity-item"
          >
            <div class="activity-icon-container">
              <div class="activity-icon" :class="getActivityIconClass(activity.type)">
                <el-icon size="16">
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
            <div class="activity-status" :class="getActivityStatusClass(activity.type)">
              {{ getActivityStatus(activity.type) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import api from '@/services/api'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import {
  TrendCharts,
  ArrowRight,
  Minus,
  User,
  UserFilled,
  Document,
  Warning,
  Clock,
  Message,
  Setting
} from '@element-plus/icons-vue'

export default {
  name: 'Dashboard',
  components: {
    TrendCharts,
    ArrowRight,
    Minus,
    User,
    UserFilled,
    Document,
    Warning,
    Clock,
    Message,
    Setting
  },
  setup () {
    const loading = ref(false)
    const loadingActivity = ref(false)
    const stats = ref({
      totalPlayers: 0,
      totalTeams: 0,
      totalDocuments: 0,
      expiringSoon: 0
    })
    const playersByTeam = ref([])
    const documentsByType = ref([])
    const recentActivity = ref([])

    const fetchDashboardData = async () => {
      try {
        loading.value = true
        const response = await api.get('/dashboard/stats')

        stats.value = response.data.stats
        playersByTeam.value = response.data.playersByTeam
        documentsByType.value = response.data.documentsByType
      } catch (error) {
        ElMessage.error('Error cargando datos del dashboard')
      } finally {
        loading.value = false
      }
    }

    const fetchRecentActivity = async () => {
      try {
        loadingActivity.value = true
        const response = await api.get('/dashboard/recent-activity?limit=10')
        recentActivity.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando actividad reciente')
      } finally {
        loadingActivity.value = false
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const getActivityIconClass = (type) => {
      const classes = {
        player_created: 'bg-blue-100 text-blue-600',
        document_uploaded: 'bg-amber-100 text-amber-600',
        convocation_created: 'bg-emerald-100 text-emerald-600'
      }
      return classes[type] || 'bg-gray-100 text-gray-600'
    }

    const getActivityStatusClass = (type) => {
      const classes = {
        player_created: 'status-success',
        document_uploaded: 'status-warning',
        convocation_created: 'status-info'
      }
      return classes[type] || 'status-neutral'
    }

    const getActivityStatus = (type) => {
      const statuses = {
        player_created: 'Nuevo',
        document_uploaded: 'Subido',
        convocation_created: 'Creada'
      }
      return statuses[type] || 'Completado'
    }

    onMounted(() => {
      fetchDashboardData()
      fetchRecentActivity()
    })

    return {
      loading,
      loadingActivity,
      stats,
      playersByTeam,
      documentsByType,
      recentActivity,
      formatDate,
      getActivityIconClass,
      getActivityStatusClass,
      getActivityStatus
    }
  }
}
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0;
  line-height: 1.2;
}

.dashboard-subtitle {
  font-size: 1rem;
  color: var(--warm-gray-600);
  margin: 0.5rem 0 0;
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
  padding: 1.5rem;
  border: 1px solid var(--warm-gray-200);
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
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon-container {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 1rem;
}

.stat-icon-container svg {
  color: white!important;
}

.stat-text {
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
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.stat-trend.positive {
  color: #059669;
}

.stat-trend.negative {
  color: #dc2626;
}

.stat-trend.neutral {
  color: var(--warm-gray-500);
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.data-card, .activity-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 1.5rem 0;
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.view-all-btn {
  color: var(--wine-600);
  font-weight: 500;
}

.view-all-btn:hover {
  color: var(--wine-700);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  color: var(--warm-gray-300);
  margin-bottom: 1rem;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.empty-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
}

.team-list, .document-list {
  padding: 0 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.team-item, .document-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.team-item:hover, .document-item:hover {
  background: var(--wine-50);
  border-color: var(--wine-200);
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
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: var(--warm-gray-100);
  color: var(--warm-gray-600);
  display: flex;
  align-items: center;
  justify-content: center;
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

.team-stats {
  text-align: right;
}

.team-count, .document-count {
  font-weight: 700;
  color: var(--wine-700);
  font-size: 1.125rem;
  line-height: 1;
}

.team-count-label {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.activity-content {
  padding: 0 1.5rem 1.5rem;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.activity-item:hover {
  background: var(--wine-50);
  border-color: var(--wine-200);
}

.activity-icon-container {
  flex-shrink: 0;
}

.activity-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-details {
  flex: 1;
  min-width: 0;
}

.activity-description {
  font-size: 0.875rem;
  color: var(--warm-gray-800);
  line-height: 1.4;
  font-weight: 500;
}

.activity-timestamp {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.activity-status {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  flex-shrink: 0;
}

.status-success {
  background: #dcfce7;
  color: #166534;
}

.status-warning {
  background: #fef3c7;
  color: #92400e;
}

.status-info {
  background: #dbeafe;
  color: #1e40af;
}

.status-neutral {
  background: var(--warm-gray-100);
  color: var(--warm-gray-700);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .data-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .card-header {
    padding: 1rem 1rem 0;
    margin-bottom: 1rem;
  }

  .team-list, .document-list, .activity-content {
    padding: 0 1rem 1rem;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-title {
    font-size: 1.5rem;
  }
}
</style>
