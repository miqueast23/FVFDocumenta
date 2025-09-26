<template>
  <div class="payment-list-container">
    <!-- Header -->
    <div class="payment-header">
      <div class="header-content">
        <h1 class="page-title">Gestión de Documentos</h1>
        <p class="page-subtitle">Administra todos los documentos de los jugadores</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filters-section">
      <div class="filters-content">
        <div class="filters-grid">
          <el-select
            v-model="filters.playerId"
            placeholder="Filtrar por jugador"
            clearable
            @change="fetchDocuments"
            class="filter-select"
          >
            <el-option
              v-for="player in players"
              :key="player.id"
              :label="`${player.first_name} ${player.last_name}`"
              :value="player.id"
            >
              <div class="option-content">
                <el-avatar :size="24" :src="player.photo_url" class="option-avatar">
                  {{ player.first_name[0] }}{{ player.last_name[0] }}
                </el-avatar>
                <span>{{ player.first_name }} {{ player.last_name }}</span>
              </div>
            </el-option>
          </el-select>

          <el-select
            v-model="filters.documentTypeId"
            placeholder="Tipo de documento"
            clearable
            @change="fetchDocuments"
            class="filter-select"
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

          <el-select
            v-model="filters.status"
            placeholder="Estado"
            clearable
            @change="fetchDocuments"
            class="filter-select"
          >
            <el-option label="Válidos" value="valid">
              <div class="option-content">
                <el-icon class="option-icon success"><Check /></el-icon>
                <span>Válidos</span>
              </div>
            </el-option>
            <el-option label="Por vencer" value="expiring">
              <div class="option-content">
                <el-icon class="option-icon warning"><Warning /></el-icon>
                <span>Por vencer</span>
              </div>
            </el-option>
            <el-option label="Vencidos" value="expired">
              <div class="option-content">
                <el-icon class="option-icon danger"><Close /></el-icon>
                <span>Vencidos</span>
              </div>
            </el-option>
          </el-select>

          <div class="filter-actions">
            <el-button @click="clearFilters" class="clear-btn">
              <el-icon><Refresh /></el-icon>
              Limpiar
            </el-button>
            <el-button type="primary" @click="fetchDocuments" class="update-btn">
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
            <el-icon class="stat-icon"><Document /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">Total Documentos</div>
          </div>
        </div>
        <div class="stat-trend">
          <el-icon class="trend-icon"><TrendCharts /></el-icon>
        </div>
      </div>

      <div class="stat-card valid">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Check /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.valid }}</div>
            <div class="stat-label">Válidos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(stats.valid, stats.total) }}%
        </div>
      </div>

      <div class="stat-card warning">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.expiring }}</div>
            <div class="stat-label">Por Vencer</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(stats.expiring, stats.total) }}%
        </div>
      </div>

      <div class="stat-card danger">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Close /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.expired }}</div>
            <div class="stat-label">Vencidos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(stats.expired, stats.total) }}%
        </div>
      </div>
    </div>

    <!-- Lista de documentos -->
    <div class="documents-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Lista de Documentos</h3>
          <p class="section-subtitle">{{ pagination.total }} documentos encontrados</p>
        </div>
        <div class="header-actions">
          <el-button
            @click="downloadSelected"
            :disabled="selectedDocuments.length === 0"
            class="download-btn"
          >
            <el-icon><Download /></el-icon>
            Descargar Seleccionados ({{ selectedDocuments.length }})
          </el-button>
        </div>
      </div>

      <div v-loading="loading" class="documents-content">
        <div v-if="documents.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <div class="empty-title">No hay documentos</div>
          <div class="empty-description">No se encontraron documentos con los filtros aplicados</div>
          <el-button @click="clearFilters" class="empty-action">
            <el-icon><Refresh /></el-icon>
            Limpiar filtros
          </el-button>
        </div>

        <div v-else class="documents-table">
          <div class="table-container">
            <table class="data-table">
              <thead class="table-header">
                <tr>
                  <th class="table-header-cell checkbox-cell">
                    <el-checkbox v-model="selectAll" @change="handleSelectAll" />
                  </th>
                  <th class="table-header-cell">Jugador</th>
                  <th class="table-header-cell">Tipo de Documento</th>
                  <th class="table-header-cell">Fecha de Carga</th>
                  <th class="table-header-cell">Fecha de Vencimiento</th>
                  <th class="table-header-cell">Estado</th>
                  <th class="table-header-cell">Acciones</th>
                </tr>
              </thead>
              <tbody class="table-body">
                <tr v-for="document in documents" :key="document.id" class="table-row">
                  <td class="table-cell checkbox-cell">
                    <el-checkbox
                      :model-value="selectedDocuments.includes(document.id)"
                      @change="(checked) => handleDocumentSelect(document.id, checked)"
                    />
                  </td>
                  <td class="table-cell">
                    <div class="player-info">
                      <el-avatar :size="40" :src="document.player_photo" class="player-avatar">
                        {{ document.first_name[0] }}{{ document.last_name[0] }}
                      </el-avatar>
                      <div class="player-details">
                        <div class="player-name">{{ document.first_name }} {{ document.last_name }}</div>
                        <div class="player-team">{{ document.team_name || 'Sin equipo' }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="document-type">
                      <el-icon class="document-icon"><Document /></el-icon>
                      <span class="document-name">{{ document.document_type_name }}</span>
                      <el-tag v-if="document.is_required" type="warning" size="small" class="required-tag">
                        Requerido
                      </el-tag>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="date-info">
                      <div class="date-primary">{{ formatDate(document.created_at) }}</div>
                      <div class="date-relative">{{ formatDateRelative(document.created_at) }}</div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <div class="expiration-info">
                      <div class="date-primary">
                        {{ document.expiration_date ? formatDate(document.expiration_date) : 'Sin vencimiento' }}
                      </div>
                      <div v-if="document.expiration_date" class="date-relative">
                        {{ formatDateRelative(document.expiration_date) }}
                      </div>
                    </div>
                  </td>
                  <td class="table-cell">
                    <el-tag
                      v-if="!document.expiration_date"
                      type="success"
                      class="status-tag"
                    >
                      Válido
                    </el-tag>
                    <el-tag
                      v-else-if="isExpired(document.expiration_date)"
                      type="danger"
                      class="status-tag"
                    >
                      Vencido
                    </el-tag>
                    <el-tag
                      v-else-if="isExpiringSoon(document.expiration_date)"
                      type="warning"
                      class="status-tag"
                    >
                      Por vencer
                    </el-tag>
                    <el-tag
                      v-else
                      type="success"
                      class="status-tag"
                    >
                      Válido
                    </el-tag>
                  </td>
                  <td class="table-cell">
                    <div class="action-buttons">
                      <el-tooltip content="Descargar" placement="top">
                        <el-button size="small" @click="downloadDocument(document)" class="action-btn download">
                          <el-icon><Download /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="Ver" placement="top">
                        <el-button size="small" @click="viewDocument(document)" class="action-btn view">
                          <el-icon><View /></el-icon>
                        </el-button>
                      </el-tooltip>
                      <el-tooltip v-if="false" content="Eliminar" placement="top">
                        <el-button
                          v-if="canDelete"
                          size="small"
                          @click="deleteDocument(document)"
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
          :page-sizes="[20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchDocuments"
          @current-change="fetchDocuments"
          class="custom-pagination"
        />
      </div>
    </div>

    <!-- Modal para visualizar documento -->
    <el-dialog
      v-model="showDocumentModal"
      :title="currentDocument.fileName"
      width="80%"
      top="5vh"
      class="document-modal"
    >
      <div class="document-viewer-container">
        <!-- PDF -->
        <iframe
          v-if="currentDocument.mimeType === 'application/pdf'"
          :src="getDocumentUrl"
          width="100%"
          height="600px"
          frameborder="0"
        ></iframe>

        <!-- Imágenes -->
        <img
          v-else-if="currentDocument.mimeType.startsWith('image/')"
          :src="getDocumentUrl"
          alt="Documento"
          style="max-width: 100%; max-height: 70vh; display: block; margin: 0 auto;"
        />

        <!-- Otros tipos de documentos (mostrar opción de descarga) -->
        <div v-else class="unsupported-document">
          <el-icon class="document-icon"><Document /></el-icon>
          <h3>Documento no soportado para vista previa</h3>
          <p>Este tipo de archivo no puede mostrarse en el visor.</p>
          <el-button
            type="primary"
            @click="downloadCurrentDocument"
            class="download-btn"
          >
            <el-icon><Download /></el-icon>
            Descargar documento
          </el-button>
        </div>
      </div>

      <template #footer>
        <el-button @click="showDocumentModal = false">Cerrar</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Check,
  Warning,
  Close,
  Refresh,
  Search,
  TrendCharts,
  Download,
  View,
  Delete
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'
import { useRoute } from 'vue-router'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'PaymentList',
  components: {
    Document,
    Check,
    Warning,
    Close,
    Refresh,
    Search,
    TrendCharts,
    Download,
    View,
    Delete
  },
  setup () {
    const store = useStore()

    const loading = ref(false)
    const documents = ref([])
    const players = ref([])
    const documentTypes = ref([])
    const selectedDocuments = ref([])
    const selectAll = ref(false)

    const route = useRoute()

    const filters = reactive({
      playerId: route.query?.player ?? null,
      documentTypeId: null,
      status: null
    })

    const pagination = reactive({
      page: 1,
      limit: 20,
      total: 0
    })

    const stats = reactive({
      total: 0,
      valid: 0,
      expiring: 0,
      expired: 0
    })

    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    const getPercentage = (value, total) => {
      return total > 0 ? Math.round((value / total) * 100) : 0
    }

    const fetchDocuments = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.page,
          limit: pagination.limit,
          ...filters
        }

        const response = await api.get('/documents', { params })
        documents.value = response.data.documents
        pagination.total = response.data.pagination.total

        calculateStats()
      } catch (error) {
        ElMessage.error('Error cargando documentos')
      } finally {
        loading.value = false
      }
    }

    const fetchPlayers = async () => {
      try {
        const response = await api.get('/players?limit=1000')
        players.value = response.data.players
      } catch (error) {
        console.error('Error cargando jugadores:', error)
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

    const calculateStats = () => {
      stats.total = documents.value.length
      stats.valid = 0
      stats.expiring = 0
      stats.expired = 0

      documents.value.forEach(doc => {
        if (!doc.expiration_date) {
          stats.valid++
        } else if (isExpired(doc.expiration_date)) {
          stats.expired++
        } else if (isExpiringSoon(doc.expiration_date)) {
          stats.expiring++
        } else {
          stats.valid++
        }
      })
    }

    const clearFilters = () => {
      Object.assign(filters, {
        playerId: null,
        documentTypeId: null,
        status: null
      })
      pagination.page = 1
      fetchDocuments()
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateRelative = (date) => {
      return dayjs(date).fromNow()
    }

    const isExpired = (date) => {
      return dayjs(date).isBefore(dayjs(), 'day')
    }

    const isExpiringSoon = (date) => {
      const daysUntilExpiration = dayjs(date).diff(dayjs(), 'day')
      return daysUntilExpiration <= 30 && daysUntilExpiration >= 0
    }

    const handleSelectAll = (checked) => {
      if (checked) {
        selectedDocuments.value = documents.value.map(doc => doc.id)
      } else {
        selectedDocuments.value = []
      }
    }

    const handleDocumentSelect = (documentId, checked) => {
      if (checked) {
        selectedDocuments.value.push(documentId)
      } else {
        const index = selectedDocuments.value.indexOf(documentId)
        if (index > -1) {
          selectedDocuments.value.splice(index, 1)
        }
      }

      selectAll.value = selectedDocuments.value.length === documents.value.length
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

    const downloadSelected = async () => {
      if (selectedDocuments.value.length === 0) return

      try {
        const response = await api.post('/documents/download-multiple-documents',
          { documentIds: selectedDocuments.value },
          { responseType: 'blob' }
        )

        const blob = new Blob([response.data], { type: 'application/zip' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `documentos-seleccionados-${new Date().toISOString().split('T')[0]}.zip`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Documentos descargados exitosamente')
      } catch (error) {
        ElMessage.error('Error descargando documentos')
      }
    }

    const showDocumentModal = ref(false)
    const currentDocument = ref({
      base64: '',
      mimeType: '',
      fileName: ''
    })

    const viewDocument = async (document) => {
      try {
        loading.value = true
        const response = await api.get(`/documents/view/${document.id}`)

        if (response.data.success) {
          currentDocument.value = response.data.data
          showDocumentModal.value = true
        } else {
          ElMessage.error('No se pudo cargar el documento')
        }
      } catch (error) {
        ElMessage.error('Error al cargar el documento')
      } finally {
        loading.value = false
      }
    }

    const downloadCurrentDocument = () => {
      if (!currentDocument.value.base64) return

      const link = document.createElement('a')
      link.href = getDocumentUrl.value
      link.download = currentDocument.value.fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      showDocumentModal.value = false
    }

    const getDocumentUrl = computed(() => {
      if (!currentDocument.value.base64) return ''
      return `data:${currentDocument.value.mimeType};base64,${currentDocument.value.base64}`
    })

    const deleteDocument = async (document) => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar el documento ${document.document_type_name}?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/documents/${document.id}`)
        ElMessage.success('Documento eliminado exitosamente')
        fetchDocuments()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando documento')
        }
      }
    }

    onMounted(() => {
      fetchDocuments()
      fetchPlayers()
      fetchDocumentTypes()
    })

    return {
      loading,
      documents,
      players,
      documentTypes,
      selectedDocuments,
      selectAll,
      filters,
      pagination,
      stats,
      canDelete,
      getPercentage,
      fetchDocuments,
      clearFilters,
      formatDate,
      formatDateRelative,
      isExpired,
      isExpiringSoon,
      handleSelectAll,
      handleDocumentSelect,
      downloadDocument,
      downloadSelected,
      viewDocument,
      deleteDocument,
      downloadCurrentDocument,
      currentDocument,
      showDocumentModal,
      getDocumentUrl
    }
  }
}
</script>

<style scoped>
.payment-list-container {
  max-width: 1800px;
  margin: 0 auto;
}

.payment-header {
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
  width: 100%;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  align-items: end;
}

.filter-select {
  width: 100%;
}

.filter-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.filter-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.filter-select :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.option-icon {
  color: var(--wine-600);
  font-size: 1rem;
}

.option-icon.success {
  color: #059669;
}

.option-icon.warning {
  color: #d97706;
}

.option-icon.danger {
  color: #dc2626;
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

.stat-card.valid::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.warning::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.danger::before {
  background: linear-gradient(90deg, #ef4444, #dc2626);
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
  margin-right: 1rem;
  flex-shrink: 0;
}

.stat-card.total .stat-icon-container {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
}

.stat-card.valid .stat-icon-container {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-card.warning .stat-icon-container {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-card.danger .stat-icon-container {
  background: linear-gradient(135deg, #ef4444, #dc2626);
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
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-500);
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

.header-actions {
  display: flex;
  gap: 1rem;
}

.download-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.download-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
}

.download-btn:disabled {
  background: var(--warm-gray-300);
  color: var(--warm-gray-500);
  transform: none;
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

.checkbox-cell {
  width: 3rem;
  text-align: center;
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

.player-team {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.document-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  width: fit-content;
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

.required-tag {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
  font-size: 0.75rem;
}

.date-info, .expiration-info {
  text-align: center;
}

.el-tag {
  width: fit-content;
  margin: auto;
  display: flex;
}

.date-info, .expiration-info {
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

.status-tag {
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 0.8rem;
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
  .filters-grid {
    grid-template-columns: 1fr;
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

  .header-actions {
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
}

.document-modal :deep(.el-dialog__body) {
  padding: 0;
}

.document-viewer-container {
  height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}

.unsupported-document {
  text-align: center;
  padding: 2rem;
}

.unsupported-document .document-icon {
  font-size: 3rem;
  color: var(--warm-gray-400);
  margin-bottom: 1rem;
}

.unsupported-document h3 {
  color: var(--warm-gray-800);
  margin-bottom: 0.5rem;
}

.unsupported-document p {
  color: var(--warm-gray-600);
  margin-bottom: 1.5rem;
}

.download-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.download-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}
</style>
