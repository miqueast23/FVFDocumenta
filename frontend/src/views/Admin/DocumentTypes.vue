<template>
  <div class="document-types-container">
    <!-- Header -->
    <div class="document-types-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Tipos de Documentos</h1>
          <p class="page-subtitle">Gestiona los tipos de documentos del sistema</p>
        </div>
        <div class="header-actions">
          <el-button @click="showCreateDialog = true" class="create-btn">
            <el-icon><Plus /></el-icon>
            Crear Tipo
          </el-button>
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
            <div class="stat-value">{{ documentTypes.length }}</div>
            <div class="stat-label">Total Tipos</div>
          </div>
        </div>
        <div class="stat-trend">
          <el-icon class="trend-icon"><TrendCharts /></el-icon>
        </div>
      </div>

      <div class="stat-card active">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Check /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ activeTypesCount }}</div>
            <div class="stat-label">Activos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(activeTypesCount, documentTypes.length) }}%
        </div>
      </div>

      <div class="stat-card required">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ requiredTypesCount }}</div>
            <div class="stat-label">Requeridos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(requiredTypesCount, documentTypes.length) }}%
        </div>
      </div>

      <div class="stat-card inactive">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Close /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ inactiveTypesCount }}</div>
            <div class="stat-label">Inactivos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(inactiveTypesCount, documentTypes.length) }}%
        </div>
      </div>
    </div>

    <!-- Lista de tipos de documentos -->
    <div class="document-types-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Tipos de Documentos</h3>
          <p class="section-subtitle">{{ documentTypes.length }} tipos registrados</p>
        </div>
      </div>

      <div v-loading="loading" class="document-types-content">
        <div v-if="documentTypes.length === 0 && !loading" class="empty-state">
          <el-icon class="empty-icon"><Document /></el-icon>
          <div class="empty-title">No hay tipos de documentos</div>
          <div class="empty-description">Comienza creando el primer tipo de documento</div>
          <el-button @click="showCreateDialog = true" class="empty-action">
            <el-icon><Plus /></el-icon>
            Crear Tipo
          </el-button>
        </div>

        <div v-else class="document-types-grid">
          <div
            v-for="docType in documentTypes"
            :key="docType.id"
            class="document-type-card"
          >
            <div class="card-header">
              <div class="type-info">
                <div class="type-icon" :class="{ 'active': docType.is_active, 'inactive': !docType.is_active }">
                  <el-icon>
                    <Document />
                  </el-icon>
                </div>
                <div class="type-details">
                  <h3 class="type-name">{{ docType.name }}</h3>
                  <div class="type-badges">
                    <el-tag
                      :type="docType.is_active ? 'success' : 'danger'"
                      size="small"
                      class="status-tag"
                    >
                      {{ docType.is_active ? 'Activo' : 'Inactivo' }}
                    </el-tag>
                    <el-tag
                      v-if="docType.is_required"
                      type="warning"
                      size="small"
                      class="required-tag"
                    >
                      Requerido
                    </el-tag>
                  </div>
                </div>
              </div>
              <el-dropdown @command="(command) => handleAction(command, docType)" @click.stop>
                <el-button type="text" class="menu-btn">
                  <el-icon><More /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">
                      <el-icon><Edit /></el-icon>
                      Editar
                    </el-dropdown-item>
                    <el-dropdown-item
                      :command="docType.is_active ? 'deactivate' : 'activate'"
                    >
                      <el-icon v-if="docType.is_active"><Close /></el-icon>
                      <el-icon v-else><Check /></el-icon>
                      {{ docType.is_active ? 'Desactivar' : 'Activar' }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <div class="card-content">
              <div v-if="docType.description" class="type-description">
                {{ docType.description }}
              </div>
              <div v-else class="no-description">
                Sin descripción
              </div>
            </div>

            <div class="card-footer">
              <div class="creation-info">
                <span class="created-date">Creado {{ formatDate(docType.created_at) }}</span>
              </div>
              <div class="type-status">
                <div class="status-indicator" :class="{ 'active': docType.is_active, 'inactive': !docType.is_active }">
                  <el-icon>
                    <Check v-if="docType.is_active" />
                    <Close v-else />
                  </el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog de crear/editar tipo -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingType ? 'Editar Tipo de Documento' : 'Crear Tipo de Documento'"
      width="600px"
      @close="resetForm"
      class="custom-dialog"
    >
      <div class="dialog-content">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="document-type-form"
        >
          <el-form-item label="Nombre" prop="name" class="form-item">
            <el-input
              v-model="form.name"
              placeholder="Nombre del tipo de documento"
              class="form-input"
            >
              <template #prefix>
                <el-icon><Document /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="Descripción" class="form-item">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="4"
              placeholder="Descripción del tipo de documento"
              class="form-textarea"
              maxlength="300"
              show-word-limit
            />
          </el-form-item>

          <el-form-item class="form-item">
            <div class="checkbox-group">
              <div class="checkbox-item">
                <el-checkbox v-model="form.isRequired" class="custom-checkbox">
                  <div class="checkbox-content">
                    <div class="checkbox-title">Documento requerido</div>
                    <div class="checkbox-description">
                      Los documentos requeridos aparecerán como obligatorios para todos los jugadores
                    </div>
                  </div>
                </el-checkbox>
              </div>

              <div v-if="editingType" class="checkbox-item">
                <el-checkbox v-model="form.isActive" class="custom-checkbox">
                  <div class="checkbox-content">
                    <div class="checkbox-title">Tipo activo</div>
                    <div class="checkbox-description">
                      Los tipos inactivos no aparecerán en los formularios
                    </div>
                  </div>
                </el-checkbox>
              </div>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-actions">
          <el-button @click="showCreateDialog = false" class="cancel-btn">
            <el-icon><Close /></el-icon>
            Cancelar
          </el-button>
          <el-button
            type="primary"
            @click="handleSubmit"
            :loading="submitting"
            class="submit-btn"
          >
            <el-icon><Check /></el-icon>
            {{ editingType ? 'Actualizar' : 'Crear' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Document,
  TrendCharts,
  Check,
  Warning,
  Close,
  More,
  Edit
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'

export default {
  name: 'DocumentTypes',
  components: {
    Plus,
    Document,
    TrendCharts,
    Check,
    Warning,
    Close,
    More,
    Edit
  },
  setup () {
    const loading = ref(false)
    const submitting = ref(false)
    const showCreateDialog = ref(false)
    const editingType = ref(null)
    const documentTypes = ref([])
    const formRef = ref()

    const form = reactive({
      name: '',
      description: '',
      isRequired: false,
      isActive: true
    })

    const rules = {
      name: [
        { required: true, message: 'El nombre es requerido', trigger: 'blur' },
        { min: 3, max: 100, message: 'El nombre debe tener entre 3 y 100 caracteres', trigger: 'blur' }
      ]
    }

    const activeTypesCount = computed(() => {
      return documentTypes.value.filter(type => type.is_active).length
    })

    const inactiveTypesCount = computed(() => {
      return documentTypes.value.filter(type => !type.is_active).length
    })

    const requiredTypesCount = computed(() => {
      return documentTypes.value.filter(type => type.is_required).length
    })

    const getPercentage = (value, total) => {
      return total > 0 ? Math.round((value / total) * 100) : 0
    }

    const fetchDocumentTypes = async () => {
      try {
        loading.value = true
        const response = await api.get('/documents/all-types')
        documentTypes.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando tipos de documentos')
      } finally {
        loading.value = false
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const handleAction = async (command, docType) => {
      switch (command) {
      case 'edit':
        editType(docType)
        break
      case 'activate':
      case 'deactivate':
        await toggleTypeStatus(docType)
        break
      }
    }

    const editType = (docType) => {
      editingType.value = docType
      Object.assign(form, {
        name: docType.name,
        description: docType.description || '',
        isRequired: docType.is_required,
        isActive: docType.is_active
      })
      showCreateDialog.value = true
    }

    const toggleTypeStatus = async (docType) => {
      try {
        const action = docType.is_active ? 'desactivar' : 'activar'
        await ElMessageBox.confirm(
          `¿Estás seguro de ${action} el tipo "${docType.name}"?`,
          'Confirmar acción',
          {
            confirmButtonText: 'Confirmar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        try {
          const res = await api.post('/documents/toggleTypeStatus', { id: docType.id, is_active: !docType.is_active })
          if (res.data.ok) {
            ElMessage.success(`Tipo ${action} exitosamente`)
          } else {
            throw new Error()
          }
        } catch (err) {
          ElMessage.error(`No se pudo ${action} el tipo ${docType.name}`)
          console.log(err)
        }

        fetchDocumentTypes()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error actualizando tipo')
        }
      }
    }

    const resetForm = () => {
      editingType.value = null
      Object.assign(form, {
        name: '',
        description: '',
        isRequired: false,
        isActive: true
      })
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        submitting.value = true

        const data = {
          name: form.name.trim(),
          description: form.description.trim(),
          isRequired: form.isRequired
        }

        if (editingType.value) {
          data.isActive = form.isActive
          // Implementar actualización
          await api.put(`/documents/types/${editingType.value.id}`, data)
          ElMessage.success('Tipo actualizado exitosamente')
          // Actualizar el item en el array local para reflejar los cambios inmediatamente
          const index = documentTypes.value.findIndex(dt => dt.id === editingType.value.id)
          if (index !== -1) documentTypes.value[index] = { ...documentTypes.value[index], ...data, is_required: data.isRequired, is_active: data.isActive }
        } else {
          await api.post('/documents/types', data)
          ElMessage.success('Tipo creado exitosamente')
        }

        showCreateDialog.value = false
        fetchDocumentTypes()
      } catch (error) {
        const action = editingType.value ? 'actualizando' : 'creando'
        let errorMessage = `Error ${action} tipo`
        if (error.response && error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message
        }
        ElMessage.error(errorMessage)
      } finally {
        submitting.value = false
      }
    }

    onMounted(() => {
      fetchDocumentTypes()
    })

    return {
      loading,
      submitting,
      showCreateDialog,
      editingType,
      documentTypes,
      formRef,
      form,
      rules,
      activeTypesCount,
      inactiveTypesCount,
      requiredTypesCount,
      getPercentage,
      formatDate,
      handleAction,
      resetForm,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.document-types-container {
  max-width: 1600px;
  margin: 0 auto;
}

.document-types-header {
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

.stat-card.active::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.required::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.inactive::before {
  background: linear-gradient(90deg, #ef4444, #dc2626);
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

.stat-card.active .stat-icon-container {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-card.required .stat-icon-container {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-card.inactive .stat-icon-container {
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
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  font-weight: 600;
}

.document-types-section {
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

.document-types-content {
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

.document-types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  padding: 1.5rem;
}

.document-type-card {
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.document-type-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.document-type-card:hover {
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

.type-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
}

.type-icon {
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

.type-icon.active {
  background: linear-gradient(135deg, #10b981, #059669);
}

.type-icon.inactive {
  background: linear-gradient(135deg, #6b7280, #4b5563);
}

.type-details {
  flex: 1;
  min-width: 0;
}

.type-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.type-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.status-tag {
  font-size: 0.75rem;
  font-weight: 500;
}

.required-tag {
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

.type-description {
  font-size: 0.875rem;
  color: var(--warm-gray-700);
  line-height: 1.4;
  background: var(--warm-gray-50);
  padding: 0.75rem;
  border-radius: 0.5rem;
  border-left: 3px solid var(--wine-500);
}

.no-description {
  font-size: 0.875rem;
  color: var(--warm-gray-400);
  font-style: italic;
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

.created-date {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.type-status {
  text-align: right;
}

.status-indicator {
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.875rem;
}

.status-indicator.active {
  background: linear-gradient(135deg, #10b981, #059669);
}

.status-indicator.inactive {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.custom-dialog :deep(.el-dialog) {
  border-radius: 1rem;
  overflow: hidden;
}

.custom-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, var(--wine-50), var(--warm-gray-50));
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.custom-dialog :deep(.el-dialog__title) {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
}

.dialog-content {
  padding: 1.5rem;
}

.document-type-form {
  width: 100%;
}

.form-item {
  margin-bottom: 1.5rem;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--warm-gray-700);
  line-height: 1.5;
}

.form-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
  padding: 0.75rem 1rem;
}

.form-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.form-input :deep(.el-input__prefix) {
  color: var(--wine-600);
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
  padding: 1rem;
  font-family: inherit;
  resize: vertical;
}

.form-textarea :deep(.el-textarea__inner):hover {
  border-color: var(--wine-400);
}

.form-textarea :deep(.el-textarea__inner):focus {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.checkbox-item {
  padding: 1rem;
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  background: var(--warm-gray-50);
  transition: all 0.2s ease;
}

.checkbox-item:hover {
  border-color: var(--wine-300);
  background: var(--wine-50);
}

.custom-checkbox :deep(.el-checkbox__label) {
  width: 100%;
}

.checkbox-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-title {
  font-size: 1rem;
  font-weight: 500;
  color: var(--warm-gray-900);
  margin-top: 4px;
}

.checkbox-description {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  line-height: 1.4;
  white-space: normal;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.cancel-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.submit-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.submit-btn:disabled {
  background: var(--warm-gray-300);
  color: var(--warm-gray-500);
  transform: none;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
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

  .document-types-grid {
    grid-template-columns: 1fr;
    padding: 1rem;
  }

  .dialog-content {
    padding: 1rem;
  }

  .dialog-actions {
    flex-direction: column-reverse;
    padding: 1rem;
  }

  :deep(.el-dialog) {
    width: fit-content;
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

  .document-type-card {
    padding: 1rem;
  }
}
</style>
