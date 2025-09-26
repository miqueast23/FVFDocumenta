<template>
  <div class="category-form-container">
    <!-- Header -->
    <div class="form-header">
      <div class="header-content">
        <div class="header-navigation">
          <el-button @click="$router.back()" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            Volver
          </el-button>
        </div>

        <div class="header-info">
          <h1 class="page-title">{{ isEdit ? 'Editar Categoría' : 'Crear Categoría' }}</h1>
          <p class="page-subtitle">
            {{ isEdit ? 'Modifica la información de la categoría' : 'Completa la información de la nueva categoría' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Formulario -->
    <div class="form-content">
      <div class="form-card">
        <div class="card-header">
          <div class="header-info">
            <h3 class="card-title">Información de la Categoría</h3>
            <p class="card-subtitle">Completa todos los campos requeridos</p>
          </div>
          <div class="form-icon">
            <el-icon><Star /></el-icon>
          </div>
        </div>

        <div class="card-content">
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="160px"
            v-loading="loading"
            class="category-form"
          >
            <div class="form-grid">
              <div class="form-section">
                <h4 class="section-title">Información Básica</h4>

                <el-form-item label="Nombre" prop="name" class="form-item">
                  <el-input
                    v-model="form.name"
                    placeholder="Ej: Sub-17"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Star /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Código" prop="code" class="form-item">
                  <el-input
                    v-model="form.code"
                    placeholder="Ej: sub-17"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Key /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Descripción" class="form-item description-item">
                  <el-input
                    v-model="form.description"
                    type="textarea"
                    :rows="3"
                    placeholder="Descripción de la categoría (opcional)"
                    class="form-textarea"
                    maxlength="300"
                    show-word-limit
                  />
                </el-form-item>
              </div>

              <div class="form-section">
                <h4 class="section-title">Rango de Edades</h4>

                <el-form-item label="Edad Mínima" prop="min_age" class="form-item">
                  <el-input-number
                    v-model="form.min_age"
                    :min="0"
                    :max="100"
                    placeholder="Edad mínima"
                    class="form-number"
                    controls-position="right"
                  />
                  <span class="field-hint">Dejar vacío si no hay límite mínimo</span>
                </el-form-item>

                <el-form-item label="Edad Máxima" prop="max_age" class="form-item">
                  <el-input-number
                    v-model="form.max_age"
                    :min="0"
                    :max="100"
                    placeholder="Edad máxima"
                    class="form-number"
                    controls-position="right"
                  />
                  <span class="field-hint">Dejar vacío si no hay límite máximo</span>
                </el-form-item>

                <!-- Vista previa -->
                <div v-if="form.name || form.code" class="preview-section">
                  <h5 class="preview-title">Vista Previa</h5>
                  <div class="category-preview">
                    <div class="preview-avatar">
                      {{ form.name ? form.name.charAt(0).toUpperCase() : '?' }}
                    </div>
                    <div class="preview-info">
                      <div class="preview-name">{{ form.name || 'Nombre de categoría' }}</div>
                      <div class="preview-code">{{ form.code || 'codigo-categoria' }}</div>
                      <div v-if="form.min_age || form.max_age" class="preview-ages">
                        <el-tag type="info" size="small">
                          {{ getAgeRangeText() }}
                        </el-tag>
                      </div>
                      <div v-if="form.description" class="preview-description">
                        {{ form.description }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <el-button @click="$router.back()" class="cancel-btn">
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
                {{ isEdit ? 'Actualizar' : 'Crear' }} Categoría
              </el-button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  Star,
  Key,
  Close,
  Check
} from '@element-plus/icons-vue'
import api from '@/services/api'

export default {
  name: 'CategoryForm',
  components: {
    ArrowLeft,
    Star,
    Key,
    Close,
    Check
  },
  setup () {
    const route = useRoute()
    const router = useRouter()

    const formRef = ref()
    const loading = ref(false)
    const submitting = ref(false)

    const isEdit = computed(() => !!route.params.id)

    const form = reactive({
      name: '',
      code: '',
      description: '',
      min_age: null,
      max_age: null
    })

    const rules = {
      name: [
        { required: true, message: 'El nombre es requerido', trigger: 'blur' },
        { min: 1, max: 100, message: 'El nombre debe tener entre 1 y 100 caracteres', trigger: 'blur' }
      ],
      code: [
        { required: true, message: 'El código es requerido', trigger: 'blur' },
        { min: 1, max: 50, message: 'El código debe tener entre 1 y 50 caracteres', trigger: 'blur' },
        { pattern: /^[a-z0-9-_]+$/, message: 'El código solo puede contener letras minúsculas, números, guiones y guiones bajos', trigger: 'blur' }
      ],
      min_age: [
        { type: 'number', message: 'Debe ser un número válido', trigger: 'blur' }
      ],
      max_age: [
        { type: 'number', message: 'Debe ser un número válido', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            if (value && form.min_age && value <= form.min_age) {
              callback(new Error('La edad máxima debe ser mayor que la mínima'))
            } else {
              callback()
            }
          },
          trigger: 'blur'
        }
      ]
    }

    const fetchCategory = async () => {
      if (!isEdit.value) return

      try {
        loading.value = true
        const response = await api.get(`/categories/${route.params.id}`)
        const category = response.data

        Object.assign(form, {
          name: category.name,
          code: category.code,
          description: category.description || '',
          min_age: category.min_age,
          max_age: category.max_age
        })
      } catch (error) {
        ElMessage.error('Error cargando categoría')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const getAgeRangeText = () => {
      if (form.min_age && form.max_age) {
        return `${form.min_age} - ${form.max_age} años`
      } else if (form.min_age) {
        return `Desde ${form.min_age} años`
      } else if (form.max_age) {
        return `Hasta ${form.max_age} años`
      }
      return ''
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        submitting.value = true

        const data = {
          name: form.name.trim(),
          code: form.code.trim().toLowerCase(),
          description: form.description.trim(),
          min_age: form.min_age,
          max_age: form.max_age
        }

        if (isEdit.value) {
          await api.put(`/categories/${route.params.id}`, data)
          ElMessage.success('Categoría actualizada exitosamente')
        } else {
          await api.post('/categories', data)
          ElMessage.success('Categoría creada exitosamente')
        }

        router.push('/admin/categories')
      } catch (error) {
        const message = error.response?.data?.error ||
          (isEdit.value ? 'Error actualizando categoría' : 'Error creando categoría')
        ElMessage.error(message)
      } finally {
        submitting.value = false
      }
    }

    onMounted(() => {
      fetchCategory()
    })

    return {
      formRef,
      loading,
      submitting,
      isEdit,
      form,
      rules,
      getAgeRangeText,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.category-form-container {
  margin: 0 auto;
}

.form-header {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.header-navigation {
  display: flex;
  align-items: center;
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

.header-info {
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

.form-content {
  display: flex;
  justify-content: center;
}

.form-card {
  width: 100%;
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: linear-gradient(135deg, var(--wine-50), var(--warm-gray-50));
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.card-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.form-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.card-content {
  padding: 2rem;
}

.category-form {
  width: 100%;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--wine-200);
}

.form-item {
  margin-bottom: 0;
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

.form-number {
  width: 100%;
}

.form-number :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.form-number :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-number :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
  display: block;
}

.description-item {
  grid-column: 1 / -1;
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

.preview-section {
  margin-top: 1rem;
  padding: 1.5rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-200);
}

.preview-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-700);
  margin: 0 0 1rem;
}

.category-preview {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.preview-avatar {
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

.preview-info {
  flex: 1;
}

.preview-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.25rem;
}

.preview-code {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  font-family: monospace;
  margin-bottom: 0.5rem;
}

.preview-ages {
  margin-bottom: 0.75rem;
}

.preview-description {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  line-height: 1.4;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 2rem;
  border-top: 1px solid var(--warm-gray-200);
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
  .form-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .card-content {
    padding: 1.5rem;
  }

  .form-actions {
    flex-direction: column-reverse;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }

  .card-header {
    padding: 1.5rem;
  }

  .card-content {
    padding: 1rem;
  }

  .category-preview {
    flex-direction: column;
    text-align: center;
  }
}
</style>
