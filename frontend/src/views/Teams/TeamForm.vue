<template>
  <div class="team-form-container">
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
          <h1 class="page-title">{{ isEdit ? 'Editar Equipo' : 'Crear Equipo' }}</h1>
          <p class="page-subtitle">
            {{ isEdit ? 'Modifica la información del equipo' : 'Completa la información del nuevo equipo' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Formulario -->
    <div class="form-content">
      <div class="form-card">
        <div class="card-header">
          <div class="header-info">
            <h3 class="card-title">Información del Equipo</h3>
            <p class="card-subtitle">Completa todos los campos requeridos</p>
          </div>
          <div class="form-icon">
            <el-icon><UserFilled /></el-icon>
          </div>
        </div>

        <div class="card-content">
          <el-form
            ref="formRef"
            :model="form"
            :rules="rules"
            label-width="160px"
            v-loading="loading"
            class="team-form"
          >
            <div class="form-grid">
              <div class="form-section">
                <h4 class="section-title">Información Básica</h4>

                <el-form-item label="Nombre del Equipo" prop="name" class="form-item">
                  <el-input
                    v-model="form.name"
                    placeholder="Ej: Selección Nacional Sub-17"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Trophy /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Categoría" prop="category_id" class="form-item">
                  <el-select
                    v-model="form.category_id"
                    placeholder="Seleccionar categoría"
                    class="form-select"
                    v-loading="loadingCategories"
                  >
                    <el-option
                      v-for="category in categories"
                      :key="category.id"
                      :label="category.name"
                      :value="category.id"
                    >
                      <div class="option-content">
                        <el-icon class="option-icon mb-9"><Star /></el-icon>
                        <div class="option-info">
                          <span class="option-name">{{ category.name }}</span>
                          <span v-if="category.min_age || category.max_age" class="option-ages">
                            {{ getAgeRangeText(category) }}
                          </span>
                        </div>
                      </div>
                    </el-option>
                  </el-select>
                </el-form-item>

                <el-form-item label="Género" prop="gender" class="form-item">
                  <el-radio-group v-model="form.gender" class="gender-group">
                    <el-radio label="masculino" class="gender-radio">
                      <div class="radio-content">
                        <el-icon class="radio-icon"><Male /></el-icon>
                        <span>Masculino</span>
                      </div>
                    </el-radio>
                    <el-radio label="femenino" class="gender-radio">
                      <div class="radio-content">
                        <el-icon class="radio-icon"><Female /></el-icon>
                        <span>Femenino</span>
                      </div>
                    </el-radio>
                    <el-radio label="mixto" class="gender-radio">
                      <div class="radio-content">
                        <el-icon class="radio-icon"><Avatar /></el-icon>
                        <span>Mixto</span>
                      </div>
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </div>

              <div class="form-section">
                <h4 class="section-title">Información Adicional</h4>

                <el-form-item label="Descripción" class="form-item description-item">
                  <el-input
                    v-model="form.description"
                    type="textarea"
                    :rows="4"
                    placeholder="Descripción del equipo, objetivos, historia, etc. (opcional)"
                    class="form-textarea"
                    maxlength="500"
                    show-word-limit
                  />
                </el-form-item>

                <!-- Vista previa -->
                <div v-if="form.name || selectedCategory || form.gender" class="preview-section">
                  <h5 class="preview-title">Vista Previa</h5>
                  <div class="team-preview">
                    <div class="preview-avatar">
                      {{ form.name ? form.name.charAt(0).toUpperCase() : '?' }}
                    </div>
                    <div class="preview-info">
                      <div class="preview-name">{{ form.name || 'Nombre del equipo' }}</div>
                      <div class="preview-meta">
                        <el-tag v-if="selectedCategory" type="primary" size="small">
                          {{ selectedCategory.name }}
                        </el-tag>
                        <el-tag v-if="form.gender" :type="getGenderTagType(form.gender)" size="small">
                          {{ getGenderLabel(form.gender) }}
                        </el-tag>
                      </div>
                      <div v-if="selectedCategory && (selectedCategory.min_age || selectedCategory.max_age)" class="preview-ages">
                        <span class="age-range">{{ getAgeRangeText(selectedCategory) }}</span>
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
                {{ isEdit ? 'Actualizar' : 'Crear' }} Equipo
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
  UserFilled,
  Trophy,
  Star,
  Male,
  Female,
  Avatar,
  Close,
  Check
} from '@element-plus/icons-vue'
import api from '@/services/api'

export default {
  name: 'TeamFormUpdated',
  components: {
    ArrowLeft,
    UserFilled,
    Trophy,
    Star,
    Male,
    Female,
    Avatar,
    Close,
    Check
  },
  setup () {
    const route = useRoute()
    const router = useRouter()

    const formRef = ref()
    const loading = ref(false)
    const loadingCategories = ref(false)
    const submitting = ref(false)
    const categories = ref([])

    const isEdit = computed(() => !!route.params.id)

    const form = reactive({
      name: '',
      category_id: null,
      gender: '',
      description: ''
    })

    const selectedCategory = computed(() => {
      return categories.value.find(cat => cat.id === form.category_id)
    })

    const rules = {
      name: [
        { required: true, message: 'El nombre del equipo es requerido', trigger: 'blur' },
        { min: 3, max: 100, message: 'El nombre debe tener entre 3 y 100 caracteres', trigger: 'blur' }
      ],
      category_id: [
        { required: true, message: 'La categoría es requerida', trigger: 'change' }
      ],
      gender: [
        { required: true, message: 'El género es requerido', trigger: 'change' }
      ]
    }

    const fetchCategories = async () => {
      try {
        loadingCategories.value = true
        const response = await api.get('/categories?active_only=true&limit=100')
        categories.value = response.data.categories
      } catch (error) {
        ElMessage.error('Error cargando categorías')
      } finally {
        loadingCategories.value = false
      }
    }

    const fetchTeam = async () => {
      if (!isEdit.value) return

      try {
        loading.value = true
        const response = await api.get(`/teams/${route.params.id}`)
        const team = response.data

        Object.assign(form, {
          name: team.name,
          category_id: team.category_id,
          gender: team.gender,
          description: team.description || ''
        })
      } catch (error) {
        ElMessage.error('Error cargando equipo')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const getAgeRangeText = (category) => {
      if (category.min_age && category.max_age) {
        return `${category.min_age} - ${category.max_age} años`
      } else if (category.min_age) {
        return `Desde ${category.min_age} años`
      } else if (category.max_age) {
        return `Hasta ${category.max_age} años`
      }
      return ''
    }

    const getGenderLabel = (gender) => {
      const labels = {
        masculino: 'Masculino',
        femenino: 'Femenino',
        mixto: 'Mixto'
      }
      return labels[gender] || gender
    }

    const getGenderTagType = (gender) => {
      const types = {
        masculino: 'primary',
        femenino: 'success',
        mixto: 'warning'
      }
      return types[gender] || 'info'
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        submitting.value = true

        const data = {
          name: form.name.trim(),
          category_id: form.category_id,
          gender: form.gender,
          description: form.description.trim()
        }

        if (isEdit.value) {
          await api.put(`/teams/${route.params.id}`, data)
          ElMessage.success('Equipo actualizado exitosamente')
        } else {
          await api.post('/teams', data)
          ElMessage.success('Equipo creado exitosamente')
        }

        router.push('/teams')
      } catch (error) {
        const message = error.response?.data?.error ||
          (isEdit.value ? 'Error actualizando equipo' : 'Error creando equipo')
        ElMessage.error(message)
      } finally {
        submitting.value = false
      }
    }

    onMounted(async () => {
      await fetchCategories()
      await fetchTeam()
    })

    return {
      formRef,
      loading,
      loadingCategories,
      submitting,
      categories,
      isEdit,
      form,
      selectedCategory,
      rules,
      getAgeRangeText,
      getGenderLabel,
      getGenderTagType,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.team-form-container {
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

.team-form {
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

.form-select {
  width: 100%;
}

.form-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.form-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-select :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.option-icon {
  color: var(--wine-600);
  font-size: 1rem;
  flex-shrink: 0;
}

.option-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.option-name {
  font-weight: 500;
  color: var(--warm-gray-900);
}

.option-ages {
  font-size: 0.75rem;
  color: var(--warm-gray-600);
}

.gender-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.gender-radio {
  margin: 0;
  padding: 1rem;
  border: 1px solid var(--warm-gray-300);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
  cursor: pointer;
  width: 100%;
}

.gender-radio:hover {
  border-color: var(--wine-400);
  background: var(--wine-50);
}

.gender-radio :deep(.el-radio__input.is-checked + .el-radio__label) {
  color: var(--wine-700);
}

.gender-radio :deep(.el-radio__input.is-checked) .el-radio__inner {
  background: var(--wine-600);
  border-color: var(--wine-600);
}

.radio-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.radio-icon {
  color: var(--wine-600);
  font-size: 1.125rem;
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

.team-preview {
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
  margin-bottom: 0.5rem;
}

.preview-meta {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.preview-ages {
  margin-bottom: 0.75rem;
}

.age-range {
  font-size: 0.75rem;
  color: var(--warm-gray-600);
  background: var(--warm-gray-100);
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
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

  .gender-group {
    gap: 0.75rem;
  }

  .gender-radio {
    padding: 0.75rem;
  }

  :deep(.el-form-item__content) {
    justify-content: center;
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

  .team-preview {
    flex-direction: column;
    text-align: center;
  }
}
</style>
