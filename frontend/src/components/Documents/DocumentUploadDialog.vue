<template>
  <el-dialog
    v-model="visible"
    :width="dialogWidth"
    :show-close="false"
    :close-on-click-modal="false"
    class="document-upload-dialog"
    align-center
    style="max-height: 99vh!important;"
  >
    <template #header>
      <div class="dialog-header">
        <div class="header-content">
          <div class="header-icon">
            <el-icon size="24"><Upload /></el-icon>
          </div>
          <div class="header-text">
            <h3 class="dialog-title">Subir Documento</h3>
            <p class="dialog-subtitle">Agrega un nuevo documento al jugador</p>
          </div>
        </div>
        <button @click="handleClose" class="close-btn">
          <el-icon><Close /></el-icon>
        </button>
      </div>
    </template>

    <div class="dialog-content">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="upload-form"
      >
        <!-- Tipo de documento -->
        <div class="form-section">
          <el-form-item label="Tipo de Documento" prop="documentTypeId" class="form-item">
            <el-select
              v-model="form.documentTypeId"
              placeholder="Seleccionar tipo de documento"
              class="document-type-select"
              size="large"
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
          </el-form-item>
        </div>

        <!-- Upload de archivo -->
        <div class="form-section">
          <el-form-item label="Archivo" prop="file" class="form-item">
            <div class="upload-container">
              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :limit="1"
                :on-change="handleFileChange"
                :on-remove="handleFileRemove"
                :on-exceed="handleExceed"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                class="file-uploader"
                drag
              >
                <div class="upload-area">
                  <div v-if="!form.file" class="upload-placeholder">
                    <el-icon class="upload-icon"><UploadFilled /></el-icon>
                    <div class="upload-text">
                      <p class="upload-title">Arrastra el archivo aquí</p>
                      <p class="upload-subtitle">o <span class="upload-link">haz clic para seleccionar</span></p>
                    </div>
                  </div>

                  <div v-else class="file-preview">
                    <div class="file-info">
                      <el-icon class="file-icon"><Document /></el-icon>
                      <div class="file-details">
                        <p class="file-name">{{ form.file.name }}</p>
                        <p class="file-size">{{ formatFileSize(form.file.size) }}</p>
                      </div>
                    </div>
                    <button @click.stop="handleFileRemove" class="remove-file-btn">
                      <el-icon><Close /></el-icon>
                    </button>
                  </div>
                </div>
              </el-upload>

              <div class="upload-help">
                <div class="help-item">
                  <el-icon class="help-icon"><InfoFilled /></el-icon>
                  <span>Formatos: PDF, DOC, DOCX, JPG, PNG</span>
                </div>
                <div class="help-item">
                  <el-icon class="help-icon"><Warning /></el-icon>
                  <span>Tamaño máximo: 10MB</span>
                </div>
              </div>
            </div>
          </el-form-item>
        </div>

        <!-- Fecha de vencimiento -->
        <div class="form-section">
          <el-form-item label="Fecha de Vencimiento (Opcional)" class="form-item">
            <el-date-picker
              v-model="form.expirationDate"
              type="date"
              placeholder="Seleccionar fecha de vencimiento"
              class="expiration-date-picker"
              size="large"
              :disabled-date="disabledDate"
            />
            <div class="field-help">
              <el-icon class="help-icon"><Calendar /></el-icon>
              <span>Deja vacío si el documento no tiene vencimiento</span>
            </div>
          </el-form-item>
        </div>

        <!-- Notas -->
        <div v-if="false" class="form-section">
          <el-form-item label="Notas Adicionales (Opcional)" class="form-item">
            <el-input
              v-model="form.notes"
              type="textarea"
              :rows="3"
              placeholder="Agrega notas o comentarios sobre este documento..."
              class="notes-input"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </div>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          @click="handleClose"
          class="cancel-btn"
          size="large"
        >
          <el-icon><Close /></el-icon>
          Cancelar
        </el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="loading"
          class="submit-btn"
          size="large"
        >
          <el-icon v-if="!loading"><Check /></el-icon>
          {{ loading ? 'Subiendo...' : 'Subir Documento' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Upload,
  Close,
  Document,
  UploadFilled,
  InfoFilled,
  Warning,
  Calendar,
  Check
} from '@element-plus/icons-vue'
import api from '@/services/api'

export default {
  name: 'DocumentUploadDialog',
  components: {
    Upload,
    Close,
    Document,
    UploadFilled,
    InfoFilled,
    Warning,
    Calendar,
    Check
  },
  props: {
    modelValue: Boolean,
    playerId: {
      type: String,
      required: true
    }
  },
  emits: ['update:modelValue', 'uploaded'],
  setup (props, { emit }) {
    const formRef = ref()
    const uploadRef = ref()
    const loading = ref(false)
    const documentTypes = ref([])

    const form = reactive({
      documentTypeId: null,
      file: null,
      expirationDate: null,
      notes: ''
    })

    const rules = {
      documentTypeId: [
        { required: true, message: 'El tipo de documento es requerido', trigger: 'change' }
      ],
      file: [
        { required: true, message: 'Debes seleccionar un archivo', trigger: 'change' }
      ]
    }

    const visible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const dialogWidth = computed(() => {
      return window.innerWidth < 768 ? '95%' : '600px'
    })

    const fetchDocumentTypes = async () => {
      try {
        const response = await api.get('/documents/types')
        documentTypes.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando tipos de documentos')
      }
    }

    const handleFileChange = (file) => {
      // Validar tamaño del archivo (10MB)
      const maxSize = 10 * 1024 * 1024
      if (file.size > maxSize) {
        ElMessage.error('El archivo es demasiado grande. Máximo 10MB.')
        return false
      }

      // Validar tipo de archivo
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/jpg',
        'image/png'
      ]

      if (!allowedTypes.includes(file.raw.type)) {
        ElMessage.error('Tipo de archivo no permitido. Solo PDF, DOC, DOCX, JPG, PNG.')
        return false
      }

      form.file = file.raw
      return true
    }

    const handleFileRemove = () => {
      form.file = null
      uploadRef.value?.clearFiles()
    }

    const handleExceed = () => {
      ElMessage.warning('Solo puedes subir un archivo a la vez')
    }

    const disabledDate = (time) => {
      // Deshabilitar fechas anteriores a hoy
      return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
    }

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const resetForm = () => {
      Object.assign(form, {
        documentTypeId: null,
        file: null,
        expirationDate: null,
        notes: ''
      })
      uploadRef.value?.clearFiles()
      formRef.value?.resetFields()
    }

    const handleClose = () => {
      if (loading.value) return
      resetForm()
      visible.value = false
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        loading.value = true

        const formData = new FormData()
        formData.append('document', form.file)
        formData.append('playerId', props.playerId)
        formData.append('documentTypeId', form.documentTypeId)

        if (form.expirationDate) {
          formData.append('expirationDate', form.expirationDate.toISOString())
        }

        if (form.notes.trim()) {
          formData.append('notes', form.notes.trim())
        }

        await api.post('/documents/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        ElMessage.success('Documento subido exitosamente')
        resetForm()
        emit('uploaded')
        visible.value = false
      } catch (error) {
        console.error('Error uploading document:', error)
        ElMessage.error('Error subiendo documento. Inténtalo de nuevo.')
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      fetchDocumentTypes()
    })

    return {
      formRef,
      uploadRef,
      loading,
      documentTypes,
      form,
      rules,
      visible,
      dialogWidth,
      handleFileChange,
      handleFileRemove,
      handleExceed,
      disabledDate,
      formatFileSize,
      handleClose,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.document-upload-dialog {
  max-height: 99vh!important;
}

.document-upload-dialog :deep(.el-dialog) {
  border-radius: 1rem;
  overflow: hidden;
}

.document-upload-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
}

.document-upload-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.document-upload-dialog :deep(.el-dialog__footer) {
  padding: 0;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background: linear-gradient(135deg, var(--wine-50), var(--warm-gray-50));
  border-bottom: 1px solid var(--warm-gray-200);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-text {
  flex: 1;
}

.dialog-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.dialog-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.close-btn {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: var(--warm-gray-100);
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: var(--warm-gray-200);
  color: var(--warm-gray-800);
}

.dialog-content {
  padding: 2rem;
  max-height: 70vh;
  overflow-y: auto;
}

.upload-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-section {
  background: var(--warm-gray-50);
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
}

.form-section:hover {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.form-item {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--warm-gray-700);
  padding-bottom: 0.5rem;
  margin-bottom: 0.75rem;
}

.document-type-select {
  width: 100%;
}

.document-type-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.document-type-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.document-type-select :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-icon {
  color: var(--wine-600);
}

.upload-container {
  width: 100%;
}

.file-uploader {
  width: 100%;
}

.file-uploader :deep(.el-upload) {
  width: 100%;
}

.file-uploader :deep(.el-upload-dragger) {
  width: 100%;
  height: auto;
  border: 2px dashed var(--warm-gray-300);
  border-radius: 0.75rem;
  background: white;
  transition: all 0.2s ease;
  padding: 0;
}

.file-uploader :deep(.el-upload-dragger:hover) {
  border-color: var(--wine-400);
  background: var(--wine-50);
}

.upload-area {
  padding: 2rem;
  width: 100%;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.upload-icon {
  font-size: 3rem;
  color: var(--wine-400);
  margin-bottom: 1rem;
}

.upload-text {
  margin: 0;
}

.upload-title {
  font-size: 1rem;
  font-weight: 500;
  color: var(--warm-gray-700);
  margin: 0 0 0.5rem;
}

.upload-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin: 0;
}

.upload-link {
  color: var(--wine-600);
  font-weight: 500;
}

.file-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: var(--wine-50);
  border-radius: 0.5rem;
  border: 1px solid var(--wine-200);
}

.file-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.file-icon {
  font-size: 2rem;
  color: var(--wine-600);
}

.file-details {
  flex: 1;
}

.file-name {
  font-weight: 500;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
  word-break: break-all;
}

.file-size {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.remove-file-btn {
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  border: none;
  background: var(--warm-gray-200);
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.remove-file-btn:hover {
  background: #ef4444;
  color: white;
}

.upload-help {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--warm-gray-200);
}

.help-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.help-icon {
  color: var(--warm-gray-500);
  font-size: 1rem;
}

.expiration-date-picker {
  width: 100%;
}

.expiration-date-picker :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.expiration-date-picker :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.expiration-date-picker :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.field-help {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.notes-input :deep(.el-textarea__inner) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
  resize: vertical;
}

.notes-input :deep(.el-textarea__inner):hover {
  border-color: var(--wine-400);
}

.notes-input :deep(.el-textarea__inner):focus {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 4px;
  background: var(--warm-gray-50);
  border-top: 1px solid var(--warm-gray-200);
}

.cancel-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
  color: var(--warm-gray-800);
}

.submit-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(199, 62, 62, 0.3);
}

.submit-btn:disabled {
  background: var(--warm-gray-300);
  color: var(--warm-gray-500);
  transform: none;
  box-shadow: none;
}

@media (max-width: 768px) {
  .dialog-header {
    padding: 1rem;
  }

  .header-content {
    gap: 0.75rem;
  }

  .header-icon {
    width: 2.5rem;
    height: 2.5rem;
  }

  .dialog-title {
    font-size: 1.125rem;
  }

  .dialog-content {
    padding: 1rem;
  }

  .form-section {
    padding: 1rem;
  }

  .upload-area {
    padding: 1.5rem;
  }

  .upload-icon {
    font-size: 2.5rem;
  }

  .dialog-footer {
    padding: 1rem;
    flex-direction: column;
  }

  .cancel-btn,
  .submit-btn {
    width: 100%;
  }
}
</style>
