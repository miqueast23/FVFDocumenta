<template>
  <div class="categories-management">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Gestión de Categorías</h1>
          <p class="page-subtitle">Administra las categorías de equipos del sistema</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="$router.push('/admin/categories/create')" class="create-btn">
            <el-icon><Plus /></el-icon>
            Nueva Categoría
          </el-button>
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filters-section">
      <div class="filters-card">
        <div class="filters-content">
          <div class="search-filter">
            <el-input
              v-model="filters.search"
              placeholder="Buscar categorías..."
              class="search-input"
              @input="handleSearch"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
          <div class="status-filter">
            <el-select v-model="filters.status" placeholder="Estado" @change="fetchCategories" class="status-select">
              <el-option label="Todas" value="all" />
              <el-option label="Activas" value="active" />
              <el-option label="Inactivas" value="inactive" />
            </el-select>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="table-section">
      <div class="table-card">
        <el-table
          :data="categories"
          v-loading="loading"
          class="categories-table"
          empty-text="No hay categorías registradas"
        >
          <el-table-column prop="name" label="Nombre" min-width="150">
            <template #default="{ row }">
              <div class="category-info">
                <div class="category-avatar">
                  {{ row.name.charAt(0).toUpperCase() }}
                </div>
                <div class="category-details">
                  <div class="category-name">{{ row.name }}</div>
                  <div class="category-code">{{ row.code }}</div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Rango de Edad" min-width="120">
            <template #default="{ row }">
              <div v-if="row.min_age || row.max_age" class="age-range">
                <el-tag type="info" size="small">
                  {{ getAgeRangeText(row) }}
                </el-tag>
              </div>
              <span v-else class="no-age-limit">Sin límite</span>
            </template>
          </el-table-column>

          <el-table-column prop="description" label="Descripción" min-width="200">
            <template #default="{ row }">
              <div class="description-cell">
                {{ row.description || 'Sin descripción' }}
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Equipos" width="100" align="center">
            <template #default="{ row }">
              <div class="stats-cell m-3">
                <el-badge :value="row.team_count || 0" type="primary">
                  <el-icon><Trophy /></el-icon>
                </el-badge>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Estado" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.is_active ? 'success' : 'danger'" size="small">
                {{ row.is_active ? 'Activa' : 'Inactiva' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="Acciones" width="200" align="center">
            <template #default="{ row }">
              <div class="actions-cell">
                <el-tooltip content="Ver detalles" placement="top">
                  <el-button size="small" @click="viewCategory(row)" class="action-btn view-btn">
                    <el-icon><View /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="Editar" placement="top">
                  <el-button size="small" type="primary" @click="editCategory(row)" class="action-btn edit-btn">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip :content="row.is_active ? 'Desactivar' : 'Activar'" placement="top">
                  <el-button
                    size="small"
                    :type="row.is_active ? 'warning' : 'success'"
                    @click="toggleCategory(row)"
                    class="action-btn toggle-btn"
                  >
                    <el-icon v-if="row.is_active"><Hide /></el-icon>
                    <el-icon v-else><View /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip v-if="false" content="Eliminar" placement="top">
                  <el-button
                    size="small"
                    type="danger"
                    @click="deleteCategory(row)"
                    class="action-btn delete-btn"
                    :disabled="row.stats?.team_count > 0"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- Paginación -->
        <div class="pagination-section">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.limit"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
            class="pagination"
          />
        </div>
      </div>
    </div>

    <!-- Modal de detalles -->
    <el-dialog
      v-model="detailsModal.visible"
      title="Detalles de la Categoría"
      width="600px"
      class="details-modal"
    >
      <div v-if="detailsModal.category" class="category-details-modal">
        <div class="modal-header">
          <div class="category-avatar-large">
            {{ detailsModal.category.name.charAt(0).toUpperCase() }}
          </div>
          <div class="category-info-large">
            <h3 class="category-name-large">{{ detailsModal.category.name }}</h3>
            <p class="category-code-large">{{ detailsModal.category.code }}</p>
            <el-tag :type="detailsModal.category.is_active ? 'success' : 'danger'" size="small">
              {{ detailsModal.category.is_active ? 'Activa' : 'Inactiva' }}
            </el-tag>
          </div>
        </div>

        <div class="modal-content">
          <div class="detail-section">
            <h4 class="section-title">Información General</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">Descripción:</span>
                <span class="detail-value">{{ detailsModal.category.description || 'Sin descripción' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Rango de edad:</span>
                <span class="detail-value">{{ getAgeRangeText(detailsModal.category) || 'Sin límite' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Fecha de creación:</span>
                <span class="detail-value">{{ formatDate(detailsModal.category.created_at) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Última actualización:</span>
                <span class="detail-value">{{ formatDate(detailsModal.category.updated_at) }}</span>
              </div>
            </div>
          </div>

          <div v-if="detailsModal.category.stats" class="detail-section">
            <h4 class="section-title">Estadísticas</h4>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon">
                  <el-icon><Trophy /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ detailsModal.category.stats.team_count }}</div>
                  <div class="stat-label">Equipos Totales</div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon male">
                  <el-icon><Male /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ detailsModal.category.stats.male_teams }}</div>
                  <div class="stat-label">Equipos Masculinos</div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon female">
                  <el-icon><Female /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ detailsModal.category.stats.female_teams }}</div>
                  <div class="stat-label">Equipos Femeninos</div>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon mixed">
                  <el-icon><Avatar /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ detailsModal.category.stats.mixed_teams }}</div>
                  <div class="stat-label">Equipos Mixtos</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Search,
  Trophy,
  View,
  Edit,
  Delete,
  Hide,
  Male,
  Female,
  Avatar
} from '@element-plus/icons-vue'
import api from '@/services/api'

export default {
  name: 'CategoriesManagement',
  components: {
    Plus,
    Search,
    Trophy,
    View,
    Edit,
    Delete,
    Hide,
    Male,
    Female,
    Avatar
  },
  setup () {
    const router = useRouter()

    const loading = ref(false)
    const categories = ref([])

    const filters = reactive({
      search: '',
      status: 'all'
    })

    const pagination = reactive({
      page: 1,
      limit: 20,
      total: 0
    })

    const detailsModal = reactive({
      visible: false,
      category: null
    })

    let searchTimeout = null

    const fetchCategories = async () => {
      try {
        loading.value = true

        const params = {
          page: pagination.page,
          limit: pagination.limit,
          search: filters.search || undefined,
          active_only: filters.status === 'active' ? 'true' : filters.status === 'inactive' ? 'false' : undefined
        }

        const response = await api.get('/categories', { params })
        categories.value = response.data.categories
        pagination.total = response.data.pagination.total
      } catch (error) {
        ElMessage.error('Error cargando categorías')
      } finally {
        loading.value = false
      }
    }

    const handleSearch = () => {
      if (searchTimeout) clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        pagination.page = 1
        fetchCategories()
      }, 500)
    }

    const handlePageChange = (page) => {
      pagination.page = page
      fetchCategories()
    }

    const handleSizeChange = (size) => {
      pagination.limit = size
      pagination.page = 1
      fetchCategories()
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

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const viewCategory = async (category) => {
      try {
        const response = await api.get(`/categories/${category.id}`)
        detailsModal.category = response.data
        detailsModal.visible = true
      } catch (error) {
        ElMessage.error('Error cargando detalles de la categoría')
      }
    }

    const editCategory = (category) => {
      router.push(`/admin/categories/${category.id}/edit`)
    }

    const toggleCategory = async (category) => {
      try {
        const action = category.is_active ? 'desactivar' : 'activar'
        await ElMessageBox.confirm(
          `¿Estás seguro de ${action} la categoría "${category.name}"?`,
          'Confirmar acción',
          {
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.patch(`/categories/${category.id}/toggle`)
        ElMessage.success(`Categoría ${action === 'activar' ? 'activada' : 'desactivada'} exitosamente`)
        fetchCategories()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error cambiando estado de la categoría')
        }
      }
    }

    const deleteCategory = async (category) => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar la categoría "${category.name}"? Esta acción no se puede deshacer.`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            type: 'error'
          }
        )

        await api.delete(`/categories/${category.id}`)
        ElMessage.success('Categoría eliminada exitosamente')
        fetchCategories()
      } catch (error) {
        if (error !== 'cancel') {
          const message = error.response?.data?.error || 'Error eliminando categoría'
          ElMessage.error(message)
        }
      }
    }

    onMounted(() => {
      fetchCategories()
    })

    return {
      loading,
      categories,
      filters,
      pagination,
      detailsModal,
      fetchCategories,
      handleSearch,
      handlePageChange,
      handleSizeChange,
      getAgeRangeText,
      formatDate,
      viewCategory,
      editCategory,
      toggleCategory,
      deleteCategory
    }
  }
}
</script>

<style scoped>
.categories-management {
  padding: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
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
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.create-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.filters-section {
  margin-bottom: 1.5rem;
}

.filters-card {
  background: white;
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
}

.filters-content {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.search-filter {
  flex: 1;
  max-width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
}

.status-filter {
  min-width: 150px;
}

.status-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
}

.table-section {
  background: white;
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-200);
  overflow: hidden;
}

.table-card {
  padding: 1.5rem;
}

.categories-table {
  width: 100%;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.category-avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
}

.category-details {
  flex: 1;
}

.category-name {
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.125rem;
}

.category-code {
  font-size: 0.75rem;
  color: var(--warm-gray-600);
  font-family: monospace;
}

.age-range {
  display: flex;
  justify-content: center;
}

.no-age-limit {
  color: var(--warm-gray-500);
  font-style: italic;
  font-size: 0.875rem;
}

.description-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--warm-gray-700);
}

.stats-cell {
  display: flex;
  justify-content: center;
}

.actions-cell {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.action-btn {
  width: 2rem;
  height: 2rem;
  padding: 0;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagination-section {
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
}

.details-modal :deep(.el-dialog__body) {
  padding: 0;
}

.category-details-modal {
  padding: 1.5rem;
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.category-avatar-large {
  width: 4rem;
  height: 4rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.category-info-large {
  flex: 1;
}

.category-name-large {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.category-code-large {
  font-size: 1rem;
  color: var(--warm-gray-600);
  font-family: monospace;
  margin: 0 0 0.5rem;
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--wine-200);
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
}

.detail-value {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-200);
}

.stat-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: var(--wine-500);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.125rem;
  flex-shrink: 0;
}

.stat-icon.male {
  background: var(--blue-500);
}

.stat-icon.female {
  background: var(--pink-500);
}

.stat-icon.mixed {
  background: var(--purple-500);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin-bottom: 0.125rem;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--warm-gray-600);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filters-content {
    flex-direction: column;
    align-items: stretch;
  }

  .search-filter {
    max-width: none;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .modal-header {
    flex-direction: column;
    text-align: center;
  }

  :deep(.el-dialog) {
    width: fit-content;
  }
}

@media (max-width: 480px) {
  .categories-management {
    padding: 1rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .actions-cell {
    flex-wrap: wrap;
  }
}
</style>
