<template>
  <div class="player-detail" v-loading="loading">
    <div v-if="player" class="player-content">
      <!-- Encabezado -->
      <div class="player-header">
        <button @click="$router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
          <span>Volver</span>
        </button>

        <div class="header-info">
          <h1 class="player-name">{{ player.first_name }} {{ player.last_name }}</h1>
          <p class="player-subtitle">
            Información detallada del jugador
            <span v-if="isMinor && false" class="minor-badge">• Menor de edad</span>
          </p>
        </div>

        <div class="header-actions">
          <el-button
            v-if="canUpdate"
            @click="$router.push(`/players/${player.id}/edit`)"
            class="edit-btn"
          >
            <el-icon><Edit /></el-icon>
            <span>Editar</span>
          </el-button>
          <el-button
            v-if="canDelete"
            @click="handleDelete"
            class="delete-btn"
          >
            <el-icon><Delete /></el-icon>
            <span>Eliminar</span>
          </el-button>
        </div>
      </div>

      <!-- Contenido principal -->
      <div class="player-main-grid">
        <!-- Sección izquierda - Información -->
        <div class="player-info-section">
          <!-- Información personal -->
          <div class="info-card">
            <div class="card-header">
              <h3 class="section-title">Información Personal</h3>
              <el-icon class="section-icon"><User /></el-icon>
            </div>
            <div class="info-grid">
              <div class="info-item">
                <label class="info-label">Cédula</label>
                <div class="info-value">{{ player.ci }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Pasaporte</label>
                <div class="info-value">{{ player.passport_number || 'No registrado' }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Email</label>
                <div class="info-value">{{ player.email }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Teléfono</label>
                <div class="info-value">{{ player.phone || 'No registrado' }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Fecha de Nacimiento</label>
                <div class="info-value">{{ formatDate(player.birth_date) }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Edad</label>
                <div class="info-value">
                  {{ playerAge }} años
                  <el-tag v-if="isMinor" type="warning" size="small" class="age-tag">
                    Menor de edad
                  </el-tag>
                </div>
              </div>
            </div>
          </div>

          <!-- Información deportiva -->
          <div class="info-card">
            <div class="card-header">
              <h3 class="section-title">Información Deportiva</h3>
              <el-icon class="section-icon"><Trophy /></el-icon>
            </div>
            <div class="info-grid">
              <div class="info-item">
                <label class="info-label">Equipo</label>
                <div class="info-value">
                  {{ player.team_name || 'Sin equipo asignado' }}
                  <div v-if="player.team_name" class="team-details">
                    {{ player.category }} • {{ player.gender }}
                  </div>
                </div>
              </div>

              <div class="info-item">
                <label class="info-label">Posición</label>
                <div class="info-value">{{ player.position || 'No especificada' }}</div>
              </div>

              <div class="info-item">
                <label class="info-label">Número de Camiseta</label>
                <div class="info-value">{{ player.jersey_number || 'No asignado' }}</div>
              </div>
            </div>
          </div>

          <!-- Sección de Representantes (solo para menores de edad) -->
          <div v-if="isMinor" class="info-card representatives-card">
            <div class="card-header">
              <h3 class="section-title">Representantes Legales</h3>
              <div class="representatives-badge">
                <el-icon class="section-icon"><UserFilled /></el-icon>
                <el-badge :value="player.representatives?.length || 0" class="item">
                </el-badge>
              </div>
            </div>

            <div v-if="!player.representatives || player.representatives.length === 0" class="empty-representatives">
              <el-icon class="empty-icon"><UserFilled /></el-icon>
              <h4 class="empty-title">Sin representantes registrados</h4>
              <p class="empty-description">Este jugador menor de edad no tiene representantes legales registrados</p>
              <el-alert
                title="Atención requerida"
                type="warning"
                description="Los jugadores menores de edad deben tener al menos un representante legal registrado."
                show-icon
                :closable="false"
                class="warning-alert"
              />
            </div>

            <div v-else class="representatives-list">
              <div
                v-for="(representative, index) in player.representatives"
                :key="representative.id || index"
                class="representative-card"
                :class="{ 'primary-representative': index === 0 }"
              >
                <div class="representative-header">
                  <div class="representative-avatar">
                    <el-avatar :size="50" class="rep-avatar">
                      {{ representative.first_name[0] }}{{ representative.last_name[0] }}
                    </el-avatar>
                    <div class="representative-type">
                      <el-tag
                        v-if="false"
                        :type="index === 0 ? 'danger' : 'primary'"
                        size="small"
                        class="type-tag"
                      >
                        {{ index === 0 ? 'Principal' : 'Secundario' }}
                      </el-tag>
                    </div>
                  </div>

                  <div class="representative-info">
                    <h4 class="rep-name">{{ representative.first_name }} {{ representative.last_name }}</h4>
                    <p class="rep-ci">CI: {{ representative.ci }}</p>
                  </div>
                </div>

                <div class="representative-details">
                  <div class="detail-row">
                    <div class="detail-item">
                      <el-icon class="detail-icon"><Message /></el-icon>
                      <div class="detail-content">
                        <span class="detail-label">Email</span>
                        <span class="detail-value">{{ representative.email }}</span>
                      </div>
                    </div>

                    <div class="detail-item">
                      <el-icon class="detail-icon"><Phone /></el-icon>
                      <div class="detail-content">
                        <span class="detail-label">Teléfono</span>
                        <span class="detail-value">{{ representative.phone || 'No registrado' }}</span>
                      </div>
                    </div>
                  </div>

                  <div v-if="representative.document_path || representative.document_name" class="document-info">
                    <div class="detail-item">
                      <el-icon class="detail-icon"><Document /></el-icon>
                      <div class="detail-content">
                        <span class="detail-label">Documento de Identidad</span>
                        <div class="document-actions">
                          <el-button
                            type="primary"
                            size="small"
                            @click="viewRepresentativeDocument(representative)"
                            class="doc-btn"
                            :loading="loadingRepDocument === representative.id"
                          >
                            <el-icon><View /></el-icon>
                            Ver
                          </el-button>
                          <el-button
                            type="default"
                            size="small"
                            @click="downloadRepresentativeDocument(representative)"
                            class="doc-btn"
                            :loading="downloadingRepDocument === representative.id"
                          >
                            <el-icon><Download /></el-icon>
                            Descargar
                          </el-button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div v-else class="missing-document">
                    <el-alert
                      title="Documento faltante"
                      type="warning"
                      description="No se ha cargado el documento de identidad de este representante."
                      show-icon
                      :closable="false"
                      class="doc-warning"
                    />
                  </div>

                  <div class="representative-dates">
                    <span class="date-info">
                      <el-icon><Calendar /></el-icon>
                      Registrado: {{ formatDate(representative.created_at) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sección derecha - Foto y estadísticas -->
        <div class="player-side-section">
          <!-- Foto del jugador -->
          <div class="profile-card">
            <div class="profile-photo-container">
              <el-avatar :size="120" :src="player.photo_url" class="profile-photo">
                {{ player.first_name[0] }}{{ player.last_name[0] }}
              </el-avatar>
              <div class="profile-status">
                <el-tag type="success" class="status-tag">Activo</el-tag>
              </div>
            </div>
            <h3 class="profile-name">{{ player.first_name }} {{ player.last_name }}</h3>
            <p class="profile-position">{{ player.position || 'Jugador' }}</p>
            <div v-if="isMinor && false" class="profile-age-warning">
              <el-tag type="warning" class="minor-tag">
                <el-icon><Warning /></el-icon>
                Menor de edad ({{ playerAge }} años)
              </el-tag>
            </div>
          </div>

          <!-- Estadísticas rápidas -->
          <div class="stats-card">
            <h3 class="section-title">Estadísticas</h3>
            <div class="stats-list">
              <div class="stat-item">
                <div class="stat-icon">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ player.documents?.length || 0 }}</span>
                  <span class="stat-label">Documentos</span>
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-icon warning">
                  <el-icon><Warning /></el-icon>
                </div>
                <div class="stat-content">
                  <span class="stat-value warning">{{ expiringDocuments.length }}</span>
                  <span class="stat-label">Por vencer</span>
                </div>
              </div>
              <div v-if="isMinor" class="stat-item">
                <div class="stat-icon representatives">
                  <el-icon><UserFilled /></el-icon>
                </div>
                <div class="stat-content">
                  <span class="stat-value">{{ player.representatives?.length || 0 }}</span>
                  <span class="stat-label">Representantes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Documentos -->
      <div class="documents-section">
        <div class="documents-header">
          <div class="header-left">
            <h3 class="section-title">Documentos</h3>
            <el-badge :value="player.documents?.length || 0" class="documents-badge">
              <el-icon size="20"><Document /></el-icon>
            </el-badge>
          </div>
          <el-button
            v-if="canCreate && false"
            type="primary"
            @click="showUploadDialog = true"
            class="upload-btn"
          >
            <el-icon><Plus /></el-icon>
            <span>Subir</span>
          </el-button>
        </div>

        <div v-if="!player.documents || player.documents.length === 0" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <h4 class="empty-title">No hay documentos</h4>
          <p class="empty-description">Este jugador no tiene documentos cargados</p>
          <el-button
            v-if="canCreate"
            type="primary"
            @click="showUploadDialog = true"
            class="empty-action-btn"
          >
            <el-icon><Plus /></el-icon>
            Subir primer documento
          </el-button>
        </div>

        <div v-else class="documents-grid">
          <div
            v-for="doc in player.documents"
            :key="doc.id"
            class="document-card cursor-pointer"
            :class="{ 'expired': isExpired(doc.expiration_date), 'expiring': isExpiringSoon(doc.expiration_date) }"
            @click="viewDocument(doc)"
          >
            <div class="document-header">
              <div class="document-type">
                <el-icon class="document-icon"><Document /></el-icon>
                <span class="document-name">{{ doc.document_type_name }}</span>
              </div>
              <el-dropdown @command="(command) => handleDocumentAction(command, doc)">
                <el-button type="text" class="document-menu-btn">
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="view">
                      <el-icon><View /></el-icon>
                      Visualizar
                    </el-dropdown-item>
                    <el-dropdown-item command="download">
                      <el-icon><Download /></el-icon>
                      Descargar
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" v-if="canDelete" divided>
                      <el-icon><Delete /></el-icon>
                      Eliminar
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <div class="document-info">
              <div class="document-date">
                <span class="date-label">Subido:</span>
                <span class="date-value">{{ formatDate(doc.created_at) }}</span>
              </div>
              <div class="document-expiry" v-if="doc.expiration_date">
                <span class="date-label">Vence:</span>
                <span class="date-value">{{ formatDate(doc.expiration_date) }}</span>
              </div>
            </div>

            <div class="document-status">
              <el-tag
                v-if="!doc.expiration_date"
                type="success"
                class="status-tag"
              >
                Válido
              </el-tag>
              <el-tag
                v-else-if="isExpired(doc.expiration_date)"
                type="danger"
                class="status-tag"
              >
                Vencido
              </el-tag>
              <el-tag
                v-else-if="isExpiringSoon(doc.expiration_date)"
                type="warning"
                class="status-tag"
              >
                Por vencer
              </el-tag>
              <el-tag v-else type="success" class="status-tag">
                Válido
              </el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog de subida de documentos -->
    <DocumentUploadDialog
      v-model="showUploadDialog"
      :player-id="playerId"
      @uploaded="handleDocumentUploaded"
    />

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
          v-else-if="currentDocument.mimeType && currentDocument.mimeType.startsWith('image/')"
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
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Edit,
  Delete,
  User,
  Trophy,
  Document,
  Warning,
  Plus,
  Download,
  MoreFilled,
  UserFilled,
  Message,
  Phone,
  View,
  Calendar
} from '@element-plus/icons-vue'
import DocumentUploadDialog from '@/components/Documents/DocumentUploadDialog.vue'
import api from '@/services/api'
import dayjs from 'dayjs'

export default {
  name: 'PlayerDetail',
  components: {
    DocumentUploadDialog,
    ArrowLeft,
    Edit,
    Delete,
    User,
    Trophy,
    Document,
    Warning,
    Plus,
    Download,
    MoreFilled,
    UserFilled,
    Message,
    Phone,
    View,
    Calendar
  },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const store = useStore()

    const loading = ref(false)
    const player = ref(null)
    const showUploadDialog = ref(false)
    const loadingRepDocument = ref(null)
    const downloadingRepDocument = ref(null)

    const playerId = computed(() => route.params.id)
    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    // Calcular edad del jugador
    const playerAge = computed(() => {
      if (!player.value?.birth_date) return null
      return dayjs().diff(dayjs(player.value.birth_date), 'year')
    })

    // Determinar si es menor de edad
    const isMinor = computed(() => {
      return playerAge.value !== null && playerAge.value < 18
    })

    const expiringDocuments = computed(() => {
      if (!player.value?.documents) return []
      return player.value.documents.filter(doc =>
        doc.expiration_date && isExpiringSoon(doc.expiration_date)
      )
    })

    const fetchPlayer = async () => {
      try {
        loading.value = true
        const response = await api.get(`/players/${playerId.value}`)
        player.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando jugador')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const isExpired = (date) => {
      return dayjs(date).isBefore(dayjs(), 'day')
    }

    const isExpiringSoon = (date) => {
      const daysUntilExpiration = dayjs(date).diff(dayjs(), 'day')
      return daysUntilExpiration <= 30 && daysUntilExpiration >= 0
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

    // Funciones para documentos de representantes
    const viewRepresentativeDocument = async (representative) => {
      try {
        loadingRepDocument.value = representative.id

        // Buscar el documento del representante en la base de datos
        const response = await api.get(`/players/representatives/${representative.id}/document/view`)

        if (response.data.success) {
          currentDocument.value = {
            base64: response.data.data.base64,
            mimeType: response.data.data.mimeType,
            fileName: response.data.data.fileName || `Documento_${representative.first_name}_${representative.last_name}.pdf`
          }
          showDocumentModal.value = true
        } else {
          ElMessage.error('No se pudo cargar el documento del representante')
        }
      } catch (error) {
        console.error('Error al cargar documento del representante:', error)
        if (error.response?.status === 404) {
          ElMessage.error('Documento del representante no encontrado')
        } else {
          ElMessage.error('Error al cargar el documento del representante')
        }
      } finally {
        loadingRepDocument.value = null
      }
    }

    const downloadRepresentativeDocument = async (representative) => {
      try {
        downloadingRepDocument.value = representative.id

        // Descargar el documento del representante
        const response = await api.get(
          `/players/representatives/${representative.id}/document/download`,
          { responseType: 'blob' }
        )

        // Crear el blob y descargar
        const blob = new Blob([response.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url

        // Obtener el nombre del archivo desde los headers o usar uno por defecto
        const contentDisposition = response.headers['content-disposition']
        let fileName = `Documento_${representative.first_name}_${representative.last_name}` // Sin extensión por defecto

        if (contentDisposition) {
          const fileNameMatch = contentDisposition.match(
            /filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?;?/i
          )
          if (fileNameMatch && fileNameMatch[1]) {
            fileName = fileNameMatch[1].trim()
          } else {
            // Alternativa para nombres sin encoding específico
            const fallbackMatch = contentDisposition.match(/filename=['"]?([^;\r\n"']*)['"]?;?/i)
            if (fallbackMatch && fallbackMatch[1]) {
              fileName = fallbackMatch[1].trim()
            }
          }
        }

        // Si el fileName no tiene extensión, intentamos deducirla del tipo MIME
        if (!fileName.includes('.')) {
          const mimeType = blob.type || response.data?.type
          const extension = mimeType.split('/')[1] || '' // Ej: 'pdf', 'png', etc.
          fileName += `.${extension}`
        }

        link.download = fileName
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Documento descargado exitosamente')
      } catch (error) {
        console.error('Error al descargar documento del representante:', error)
        if (error.response?.status === 404) {
          ElMessage.error('Documento del representante no encontrado')
        } else {
          ElMessage.error('Error al descargar el documento del representante')
        }
      } finally {
        downloadingRepDocument.value = null
      }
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
        console.log(error)
        ElMessage.error('Error descargando documento')
      }
    }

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
        fetchPlayer()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando documento')
        }
      }
    }

    const handleDocumentAction = (command, doc) => {
      switch (command) {
      case 'view':
        viewDocument(doc)
        break
      case 'download':
        downloadDocument(doc)
        break
      case 'delete':
        deleteDocument(doc)
        break
      }
    }

    const handleDelete = async () => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar al jugador ${player.value.first_name} ${player.value.last_name}?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/players/${playerId.value}`)
        ElMessage.success('Jugador eliminado exitosamente')
        router.push('/players')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando jugador')
        }
      }
    }

    const handleDocumentUploaded = () => {
      showUploadDialog.value = false
      fetchPlayer()
    }

    onMounted(() => {
      fetchPlayer()
    })

    return {
      loading,
      player,
      showUploadDialog,
      playerId,
      playerAge,
      isMinor,
      canCreate,
      canUpdate,
      canDelete,
      expiringDocuments,
      loadingRepDocument,
      downloadingRepDocument,
      formatDate,
      isExpired,
      isExpiringSoon,
      handleDocumentAction,
      handleDelete,
      handleDocumentUploaded,
      downloadCurrentDocument,
      showDocumentModal,
      currentDocument,
      getDocumentUrl,
      viewDocument,
      viewRepresentativeDocument,
      downloadRepresentativeDocument
    }
  }
}
</script>

<style scoped>
.player-detail {
  max-width: 1400px;
  margin: 0 auto;
}

.player-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.back-btn:hover {
  background: #e5e7eb;
  color: #374151;
  transform: translateX(-2px);
}

.header-info {
  flex: 1;
  padding: 0 1.5rem;
}

.player-name {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
  line-height: 1.2;
}

.player-subtitle {
  font-size: 1rem;
  color: #6b7280;
  margin: 0.5rem 0 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.minor-badge {
  color: #d97706;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.edit-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

.delete-btn {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.player-main-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

@media (min-width: 1024px) {
  .player-main-grid {
    grid-template-columns: 2fr 1fr;
  }
}

.player-info-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.player-side-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-self: start;
}

.info-card, .profile-card, .stats-card, .documents-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.info-card:hover, .profile-card:hover, .stats-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.section-icon {
  color: #dc2626;
  font-size: 1.25rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.info-value {
  font-size: 0.9375rem;
  color: #111827;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.age-tag {
  font-size: 0.75rem;
}

.team-details {
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.profile-card {
  text-align: center;
}

.profile-photo-container {
  position: relative;
  display: inline-block;
  margin-bottom: 1rem;
}

.profile-photo {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  font-weight: 600;
  border: 3px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.profile-status {
  position: absolute;
  bottom: 0;
  right: 0;
}

.status-tag {
  border-radius: 9999px;
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
}

.profile-name {
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem;
}

.profile-position {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}

.profile-age-warning {
  margin-top: 1rem;
}

.minor-tag {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: #fef2f2;
}

.stat-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  background: #fecaca;
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon.warning {
  background: #fef3c7;
  color: #d97706;
}

.stat-icon.representatives {
  background: #dbeafe;
  color: #2563eb;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  line-height: 1;
}

.stat-value.warning {
  color: #d97706;
}

.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

/* Estilos para representantes */
.representatives-card {
  /*border-left: 4px solid #dc2626;*/
}

.representatives-badge {
  display: flex;
  align-items: center;
  gap: 0rem;
}

.badge-text {
  font-size: 0.875rem;
  color: #6b7280;
}

.empty-representatives {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  color: #d1d5db;
  margin-bottom: 1rem;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 0.5rem;
}

.empty-description {
  font-size: 0.875rem;
  color: #9ca3af;
  margin: 0 0 1.5rem;
}

.warning-alert {
  max-width: 400px;
}

.representatives-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.representative-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
}

.representative-card:hover {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.representative-card.primary-representative {
  /*border-left: 4px solid #dc2626;
  background: #fef2f2;*/
}

.representative-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.representative-avatar {
  position: relative;
}

.rep-avatar {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-weight: 600;
}

.representative-type {
  position: absolute;
  bottom: -5px;
  right: -5px;
}

.type-tag {
  font-size: 0.625rem;
  padding: 0.125rem 0.375rem;
}

.representative-info {
  flex: 1;
}

.rep-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.25rem;
}

.rep-ci {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.representative-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.detail-icon {
  color: #6b7280;
  font-size: 1rem;
  flex-shrink: 0;
}

.detail-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.detail-label {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 0.125rem;
}

.detail-value {
  font-size: 0.875rem;
  color: #111827;
  font-weight: 500;
}

.document-info {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.document-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.doc-btn {
  font-size: 0.75rem;
  padding: 0.375rem 0.75rem;
}

.missing-document {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.doc-warning {
  margin: 0;
}

.representative-dates {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.date-info {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.documents-section {
  grid-column: 1 / -1;
}

.documents-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.documents-badge {
  background: #fecaca;
  color: #dc2626;
  padding: 0.5rem;
  border-radius: 0.5rem;
}

.upload-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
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
  color: #d1d5db;
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 0.5rem;
}

.empty-description {
  font-size: 1rem;
  color: #9ca3af;
  margin: 0 0 2rem;
}

.empty-action-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
}

.documents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.document-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem;
  transition: all 0.2s ease;
}

.document-card:hover {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.document-card.expired {
  border-color: #fca5a5;
  background: #fef2f2;
}

.document-card.expiring {
  border-color: #fcd34d;
  background: #fffbeb;
}

.document-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.document-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.document-icon {
  color: #dc2626;
}

.document-name {
  font-weight: 500;
  color: #111827;
}

.document-menu-btn {
  color: #6b7280;
  padding: 0.25rem;
}

.document-menu-btn:hover {
  color: #374151;
  background: #f3f4f6;
}

.document-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.document-date, .document-expiry {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.date-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.date-value {
  font-size: 0.875rem;
  color: #111827;
  font-weight: 500;
}

.document-status {
  display: flex;
  justify-content: flex-end;
}

.unsupported-document {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
}

.unsupported-document .document-icon {
  font-size: 4rem;
  color: #6b7280;
  margin-bottom: 1rem;
}

.unsupported-document h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.5rem;
}

.unsupported-document p {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 2rem;
}

.download-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
}

@media (max-width: 768px) {
  .player-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .header-info {
    padding: 0;
    text-align: center;
  }

  .header-actions {
    justify-content: center;
  }

  .player-name {
    font-size: 1.5rem;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .documents-grid {
    grid-template-columns: 1fr;
  }

  .detail-row {
    grid-template-columns: 1fr;
  }

  .representative-header {
    flex-direction: column;
    text-align: center;
    gap: 0.75rem;
  }

  .document-actions {
    flex-direction: column;
  }
}

.el-dropdown {
  margin: unset;
}
</style>
