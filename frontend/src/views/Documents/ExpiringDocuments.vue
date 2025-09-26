<template>
  <div class="expiring-documents-container">
    <!-- Header -->
    <div class="expiring-header">
      <div class="header-content">
        <h1 class="page-title">Documentos Próximos a Vencer</h1>
        <p class="page-subtitle">Documentos que vencen en los próximos días</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filters-section">
      <div class="filters-content">
        <div class="filters-left">
          <el-select
            v-model="filters.days"
            @change="fetchExpiringDocuments"
            class="days-select"
          >
            <el-option label="Próximos 15 días" :value="15">
              <div class="option-content">
                <el-icon class="option-icon critical"><Warning /></el-icon>
                <span>Próximos 15 días</span>
              </div>
            </el-option>
            <el-option label="Próximos 60 días" :value="60">
              <div class="option-content">
                <el-icon class="option-icon warning"><Clock /></el-icon>
                <span>Próximos 60 días</span>
              </div>
            </el-option>
            <el-option label="Próximos 120 días" :value="120">
              <div class="option-content">
                <el-icon class="option-icon info"><InfoFilled /></el-icon>
                <span>Próximos 120 días</span>
              </div>
            </el-option>
            <el-option label="Próximos 365 días" :value="365">
              <div class="option-content">
                <el-icon class="option-icon neutral"><Calendar /></el-icon>
                <span>Próximos 365 días</span>
              </div>
            </el-option>
          </el-select>

          <el-select
            v-model="filters.documentTypeId"
            placeholder="Tipo de documento"
            clearable
            @change="fetchExpiringDocuments"
            class="type-select"
          >
            <el-option
              v-for="type in documentTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            >
              <div class="option-content">
                <el-icon class="option-icon"><Document /></el-icon>
                <span>{{ type.name }}</span>
              </div>
            </el-option>
          </el-select>
        </div>

        <div class="filters-actions">
          <el-button
            v-if="false"
            @click="sendNotifications"
            :loading="sendingNotifications"
            class="notifications-btn"
          >
            <el-icon><Message /></el-icon>
            Enviar Notificaciones
          </el-button>
          <el-button @click="exportData" class="export-btn">
            <el-icon><Download /></el-icon>
            Exportar
          </el-button>
        </div>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="stats-grid">
      <div class="stat-card critical">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ criticalDocuments.length }}</div>
            <div class="stat-label">Críticos (≤ 15 días)</div>
          </div>
        </div>
        <div class="stat-progress">
          <div class="progress-bar">
            <div
              class="progress-fill critical"
              :style="{ width: `${getPercentage(criticalDocuments.length, filteredDocuments.length)}%` }"
            ></div>
          </div>
          <span class="progress-text">{{ getPercentage(criticalDocuments.length, filteredDocuments.length) }}%</span>
        </div>
      </div>

      <div class="stat-card warning">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ warningDocuments.length }}</div>
            <div class="stat-label">Advertencia (≤ 2 meses)</div>
          </div>
        </div>
        <div class="stat-progress">
          <div class="progress-bar">
            <div
              class="progress-fill warning"
              :style="{ width: `${getPercentage(warningDocuments.length, filteredDocuments.length)}%` }"
            ></div>
          </div>
          <span class="progress-text">{{ getPercentage(warningDocuments.length, filteredDocuments.length) }}%</span>
        </div>
      </div>

      <div class="stat-card info">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><InfoFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ infoDocuments.length }}</div>
            <div class="stat-label">Información (≤ 4 meses)</div>
          </div>
        </div>
        <div class="stat-progress">
          <div class="progress-bar">
            <div
              class="progress-fill info"
              :style="{ width: `${getPercentage(infoDocuments.length, filteredDocuments.length)}%` }"
            ></div>
          </div>
          <span class="progress-text">{{ getPercentage(infoDocuments.length, filteredDocuments.length) }}%</span>
        </div>
      </div>

      <div class="stat-card total">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ filteredDocuments.length }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>
        <div class="stat-trend">
          <el-icon class="trend-icon"><TrendCharts /></el-icon>
          <span class="trend-text">{{ filters.days }} días</span>
        </div>
      </div>
    </div>

    <!-- Lista de documentos -->
    <div class="documents-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Documentos por Vencer</h3>
          <p class="section-subtitle">Ordenados por prioridad y días restantes</p>
        </div>
        <div class="header-filters">
          <el-button-group class="priority-filter">
            <el-button
              :type="priorityFilter === 'all' ? 'primary' : ''"
              @click="priorityFilter = 'all'"
              size="small"
            >
              Todos
            </el-button>
            <el-button
              :type="priorityFilter === 'critical' ? 'danger' : ''"
              @click="priorityFilter = 'critical'"
              size="small"
            >
              Críticos
            </el-button>
            <el-button
              :type="priorityFilter === 'warning' ? 'warning' : ''"
              @click="priorityFilter = 'warning'"
              size="small"
            >
              Advertencia
            </el-button>
          </el-button-group>
        </div>
      </div>

      <div v-loading="loading" class="documents-content">
        <div v-if="displayedDocuments.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon"><Check /></el-icon>
          <div class="empty-title">¡Excelente!</div>
          <div class="empty-description">
            No hay documentos próximos a vencer en este período
          </div>
          <el-button @click="filters.days = 60; fetchExpiringDocuments()" class="empty-action">
            <el-icon><Search /></el-icon>
            Ver próximos 60 días
          </el-button>
        </div>

        <div v-else class="documents-table">
          <div class="table-container">
            <table class="data-table">
              <thead class="table-header">
                <tr>
                  <th class="table-header-cell">Prioridad</th>
                  <th class="table-header-cell">Jugador</th>
                  <th class="table-header-cell">Documento</th>
                  <th class="table-header-cell">Fecha de Vencimiento</th>
                  <th class="table-header-cell">Días Restantes</th>
                  <th class="table-header-cell">Equipo</th>
                  <th class="table-header-cell">Acciones</th>
                </tr>
              </thead>
              <tbody class="table-body">
                <tr
                  v-for="document in displayedDocuments"
                  :key="document.id"
                  class="table-row"
                  :class="getRowClass(document)"
                >
                  <td class="table-cell priority-cell">
                    <div class="priority-indicator">
                      <el-icon
                        v-if="document.days_until_expiration <= 15"
                        class="priority-icon critical"
                        size="20"
                      >
                        <Warning />
                      </el-icon>
                      <el-icon
                        v-else-if="document.days_until_expiration <= 60"
                        class="priority-icon warning"
                        size="20"
                      >
                        <Clock />
                      </el-icon>
                      <el-icon
                        v-else
                        class="priority-icon info"
                        size="20"
                      >
                        <InfoFilled />
                      </el-icon>
                      <div class="priority-pulse" :class="getPriorityClass(document)"></div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="player-info">
                      <el-avatar :size="40" :src="document.player_photo" class="player-avatar">
                        {{ document.first_name[0] }}{{ document.last_name[0] }}
                      </el-avatar>
                      <div class="player-details">
                        <div class="player-name">{{ document.first_name }} {{ document.last_name }}</div>
                        <div class="player-email">{{ document.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="document-info">
                      <el-icon class="document-icon"><Document /></el-icon>
                      <span class="document-name">{{ document.document_type_name }}</span>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="expiration-info">
                      <div class="date-primary">{{ formatDate(document.expiration_date) }}</div>
                      <div v-if="false" class="date-relative">{{ formatDateRelative(document.expiration_date) }}</div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-tag
                      :type="getTagType(document)"
                      class="days-tag"
                      :class="getPriorityClass(document)"
                    >
                      <el-icon class="tag-icon">
                        <Clock v-if="document.days_until_expiration > 0" />
                        <Warning v-else />
                      </el-icon>
                      {{ document.days_until_expiration }} días
                    </el-tag>
                  </td>
                  <td class="table-cell">
                    <el-tag v-if="document.team_name" type="success" class="team-tag">
                      {{ document.team_name }}
                    </el-tag>
                    <span v-else class="no-team">Sin equipo</span>
                  </td>
                  <td class="table-cell">
                    <div class="action-buttons">
                      <el-tooltip content="Descargar" placement="top">
                        <el-button size="small" @click="downloadDocument(document)" class="action-btn download">
                          <el-icon><Download /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Ver Jugador" placement="top">
                        <el-button size="small" @click="viewPlayer(document)" class="action-btn view">
                          <el-icon><User /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-button v-if="false" size="small" @click="sendReminder(document)" class="action-btn reminder">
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
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Warning,
  Clock,
  InfoFilled,
  Calendar,
  Document,
  Message,
  Download,
  Check,
  Search,
  TrendCharts,
  User
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'ExpiringDocuments',
  components: {
    Warning,
    Clock,
    InfoFilled,
    Calendar,
    Document,
    Message,
    Download,
    Check,
    Search,
    TrendCharts,
    User
  },
  setup () {
    const router = useRouter()

    const loading = ref(false)
    const sendingNotifications = ref(false)
    const documents = ref([])
    const documentTypes = ref([])
    const priorityFilter = ref('all')

    const filters = reactive({
      days: 120,
      documentTypeId: null
    })

    const filteredDocuments = computed(() => {
      let filtered = documents.value

      if (filters.documentTypeId) {
        filtered = filtered.filter(doc => doc.document_type_id === filters.documentTypeId)
      }

      return filtered.sort((a, b) => a.days_until_expiration - b.days_until_expiration)
    })

    const displayedDocuments = computed(() => {
      if (priorityFilter.value === 'all') {
        return filteredDocuments.value
      } else if (priorityFilter.value === 'critical') {
        return criticalDocuments.value
      } else if (priorityFilter.value === 'warning') {
        return warningDocuments.value
      }
      return filteredDocuments.value
    })

    const criticalDocuments = computed(() =>
      filteredDocuments.value.filter(doc => doc.days_until_expiration <= 15)
    )

    const warningDocuments = computed(() =>
      filteredDocuments.value.filter(doc => doc.days_until_expiration > 15 && doc.days_until_expiration <= 60)
    )

    const infoDocuments = computed(() =>
      filteredDocuments.value.filter(doc => doc.days_until_expiration > 60)
    )

    const getPercentage = (value, total) => {
      return total > 0 ? Math.round((value / total) * 100) : 0
    }

    const fetchExpiringDocuments = async () => {
      try {
        loading.value = true
        const response = await api.get(`/documents/expiring?days=${filters.days}&noExpired=1`)
        documents.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando documentos próximos a vencer')
      } finally {
        loading.value = false
      }
    }

    const fetchDocumentTypes = async () => {
      try {
        const response = await api.get('/documents/types')
        documentTypes.value = response.data
      } catch (error) {
        console.error('Error cargando tipos de documentos:', error)
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateRelative = (date) => {
      return dayjs(date).fromNow()
    }

    const getTagType = (document) => {
      if (document.days_until_expiration <= 15) return 'danger'
      if (document.days_until_expiration <= 60) return 'warning'
      return 'info'
    }

    const getPriorityClass = (document) => {
      if (document.days_until_expiration <= 15) return 'critical'
      if (document.days_until_expiration <= 60) return 'warning'
      return 'info'
    }

    const getRowClass = (document) => {
      const priority = getPriorityClass(document)
      return `row-${priority}`
    }

    const downloadDocument = async (doc) => {
      try {
        const response = await api.get(`/documents/download/${doc.id}`, {
          responseType: 'blob'
        })

        const blob = new Blob([response.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = doc.file_name
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } catch (error) {
        ElMessage.error('Error descargando documento')
      }
    }

    const viewPlayer = (document) => {
      router.push(`/players/${document.player_id}`)
    }

    const sendReminder = async (document) => {
      try {
        ElMessage.success(`Recordatorio enviado a ${document.first_name} ${document.last_name}`)
      } catch (error) {
        ElMessage.error('Error enviando recordatorio')
      }
    }

    const sendNotifications = async () => {
      try {
        sendingNotifications.value = true
        await new Promise(resolve => setTimeout(resolve, 2000))
        ElMessage.success('Notificaciones enviadas exitosamente')
      } catch (error) {
        ElMessage.error('Error enviando notificaciones')
      } finally {
        sendingNotifications.value = false
      }
    }

    const exportData = () => {
      try {
        const data = filteredDocuments.value.map(doc => ({
          Jugador: `${doc.first_name} ${doc.last_name}`,
          Email: doc.email,
          Documento: doc.document_type_name,
          'Fecha de Vencimiento': formatDate(doc.expiration_date),
          'Días Restantes': doc.days_until_expiration,
          Equipo: doc.team_name || 'Sin equipo',
          Prioridad: doc.days_until_expiration <= 15
            ? 'Crítica'
            : doc.days_until_expiration <= 60 ? 'Advertencia' : 'Información'
        }))

        const csv = convertToCSV(data)
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `documentos-por-vencer-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Datos exportados exitosamente')
      } catch (error) {
        ElMessage.error('Error exportando datos')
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
      fetchExpiringDocuments()
      fetchDocumentTypes()
    })

    return {
      loading,
      sendingNotifications,
      documents,
      documentTypes,
      priorityFilter,
      filters,
      filteredDocuments,
      displayedDocuments,
      criticalDocuments,
      warningDocuments,
      infoDocuments,
      getPercentage,
      fetchExpiringDocuments,
      formatDate,
      formatDateRelative,
      getTagType,
      getPriorityClass,
      getRowClass,
      downloadDocument,
      viewPlayer,
      sendReminder,
      sendNotifications,
      exportData
    }
  }
}
</script>

<style scoped>
.expiring-documents-container {
  max-width: 1800px;
  margin: 0 auto;
}

.expiring-header {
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

.days-select, .type-select {
  min-width: 200px;
}

.days-select :deep(.el-input__wrapper),
.type-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.days-select :deep(.el-input__wrapper):hover,
.type-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.days-select :deep(.el-input__wrapper.is-focus),
.type-select :deep(.el-input__wrapper.is-focus) {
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

.option-icon.critical {
  color: #dc2626;
}

.option-icon.warning {
  color: #d97706;
}

.option-icon.info {
  color: #2563eb;
}

.option-icon.neutral {
  color: var(--warm-gray-500);
}

.filters-actions {
  display: flex;
  gap: 0.75rem;
}

.notifications-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.notifications-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
}

.export-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.export-btn:hover {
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

.stat-card.critical::before {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.stat-card.warning::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.info::before {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.stat-card.total::before {
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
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

.stat-card.critical .stat-icon-container {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.stat-card.warning .stat-icon-container {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-card.info .stat-icon-container {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.stat-card.total .stat-icon-container {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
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

.stat-progress {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.progress-bar {
  flex: 1;
  height: 0.5rem;
  background: var(--warm-gray-200);
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.3s ease;
}

.progress-fill.critical {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.progress-fill.warning {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.progress-fill.info {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.progress-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  min-width: 3rem;
  text-align: right;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  opacity: 0.7;
}

.trend-icon {
  font-size: 1.25rem;
  color: var(--warm-gray-400);
}

.trend-text {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 500;
}

.documents-section {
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

.header-info {
  flex: 1;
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

.header-filters {
  display: flex;
  gap: 1rem;
}

.priority-filter :deep(.el-button) {
  border-radius: 0.5rem;
  font-size: 0.875rem;
}

.documents-content {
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
  color: #10b981;
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #059669;
  margin-bottom: 0.5rem;
}

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin-bottom: 2rem;
  max-width: 400px;
}

.empty-action {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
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

.table-row.row-critical {
  border-left: 3px solid #ef4444;
}

.table-row.row-warning {
  border-left: 3px solid #f59e0b;
}

.table-row.row-info {
  border-left: 3px solid #3b82f6;
}

.table-cell {
  padding: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
  vertical-align: top;
}

.priority-cell {
  width: 4rem;
  text-align: center;
}

.priority-indicator {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.priority-icon {
  z-index: 2;
  position: relative;
}

.priority-icon.critical {
  color: #dc2626;
}

.priority-icon.warning {
  color: #d97706;
}

.priority-icon.info {
  color: #2563eb;
}

.priority-pulse {
  position: absolute;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  opacity: 0.3;
  animation: pulse 2s infinite;
}

.priority-pulse.critical {
  background: #ef4444;
}

.priority-pulse.warning {
  background: #f59e0b;
}

.priority-pulse.info {
  background: #3b82f6;
}

@keyframes pulse {
  0% {
    transform: scale(0.8);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.1;
  }
  100% {
    transform: scale(0.8);
    opacity: 0.3;
  }
}

.player-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: auto;
  width: fit-content;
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

.player-email {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.document-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  margin: auto;
}

.document-icon {
  color: var(--wine-600);
  font-size: 1rem;
  flex-shrink: 0;
}

.document-name {
  font-weight: 500;
  color: var(--warm-gray-900);
}

.expiration-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: center;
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

.days-tag {
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.days-tag.critical {
  animation: pulse-tag 2s infinite;
}

@keyframes pulse-tag {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.tag-icon {
  font-size: 0.75rem;
}

.team-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  font-size: 0.8rem;
  width: fit-content;
  margin: auto;
  display: flex;
}

.no-team {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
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

.action-btn.download {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0369a1;
}

.action-btn.download:hover {
  background: #0369a1;
  color: white;
  transform: translateY(-1px);
}

.action-btn.view {
  background: var(--wine-50);
  border: 1px solid var(--wine-200);
  color: var(--wine-600);
}

.action-btn.view:hover {
  background: var(--wine-600);
  color: white;
  transform: translateY(-1px);
}

.action-btn.reminder {
  background: #fef3c7;
  border: 1px solid #fde68a;
  color: #d97706;
}

.action-btn.reminder:hover {
  background: #d97706;
  color: white;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .filters-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filters-left {
    flex-direction: column;
  }

  .filters-actions {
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

  .header-filters {
    justify-content: center;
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

  .days-select, .type-select {
    min-width: auto;
  }
}
</style>
