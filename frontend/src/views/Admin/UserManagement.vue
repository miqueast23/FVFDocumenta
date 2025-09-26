<template>
  <div class="user-management-container">
    <!-- Header -->
    <div class="user-management-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Gestión de Usuarios</h1>
          <p class="page-subtitle">Administra usuarios y permisos del sistema</p>
        </div>
        <div class="header-actions">
          <el-button @click="showCreateDialog = true" class="create-btn">
            <el-icon><Plus /></el-icon>
            Crear Usuario
          </el-button>
        </div>
      </div>
    </div>

    <!-- Estadísticas rápidas -->
    <div class="stats-grid">
      <div class="stat-card total">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ users.length }}</div>
            <div class="stat-label">Total Usuarios</div>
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
            <div class="stat-value">{{ activeUsersCount }}</div>
            <div class="stat-label">Activos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(activeUsersCount, users.length) }}%
        </div>
      </div>

      <div class="stat-card roles">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Key /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ roles.length }}</div>
            <div class="stat-label">Roles</div>
          </div>
        </div>
        <div class="stat-percentage">
          Disponibles
        </div>
      </div>

      <div class="stat-card inactive">
        <div class="stat-content">
          <div class="stat-icon-container">
            <el-icon class="stat-icon"><Close /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ inactiveUsersCount }}</div>
            <div class="stat-label">Inactivos</div>
          </div>
        </div>
        <div class="stat-percentage">
          {{ getPercentage(inactiveUsersCount, users.length) }}%
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="filters-section">
      <div class="filters-content">
        <div class="search-container">
          <el-input
            v-model="filters.search"
            placeholder="Buscar usuarios por nombre o email..."
            prefix-icon="Search"
            clearable
            @input="handleSearch"
            class="search-input"
          />
        </div>
        <div class="filter-controls">
          <el-select
            v-model="filters.roleId"
            placeholder="Filtrar por rol"
            clearable
            @change="fetchUsers"
            class="role-select"
          >
            <el-option
              v-for="role in roles"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            >
              <div class="option-content">
                <el-icon class="option-icon"><Key /></el-icon>
                <div class="option-details">
                  <div class="option-name">{{ role.name }}</div>
                  <div class="option-description">{{ role.description }}</div>
                </div>
              </div>
            </el-option>
          </el-select>

          <el-select
            v-model="filters.status"
            placeholder="Estado"
            clearable
            @change="fetchUsers"
            class="status-select"
          >
            <el-option label="Activos" value="active">
              <div class="option-content">
                <el-icon class="option-icon active"><Check /></el-icon>
                <span>Activos</span>
              </div>
            </el-option>
            <el-option label="Inactivos" value="inactive">
              <div class="option-content">
                <el-icon class="option-icon inactive"><Close /></el-icon>
                <span>Inactivos</span>
              </div>
            </el-option>
          </el-select>

          <div class="filter-actions">
            <el-button @click="clearFilters" class="clear-btn">
              <el-icon><Refresh /></el-icon>
              Limpiar
            </el-button>
            <el-button @click="fetchUsers" class="update-btn">
              <el-icon><Search /></el-icon>
              Actualizar
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Lista de usuarios -->
    <div class="users-section">
      <div class="section-header">
        <div class="header-info">
          <h3 class="section-title">Lista de Usuarios</h3>
          <p class="section-subtitle">{{ pagination.total }} usuarios encontrados</p>
        </div>
      </div>

      <div class="users-content">
        <div class="table-container" v-loading="loading">
          <table class="data-table">
            <thead class="table-header">
              <tr>
                <th class="table-header-cell">Usuario</th>
                <th class="table-header-cell">Rol</th>
                <th class="table-header-cell">Estado</th>
                <th class="table-header-cell">Fecha de Registro</th>
                <th class="table-header-cell">Acciones</th>
              </tr>
            </thead>
            <tbody class="table-body">
              <tr v-if="users.length === 0 && !loading">
                <td colspan="5" class="table-cell empty-cell">
                  <div class="empty-state">
                    <el-icon class="empty-icon"><User /></el-icon>
                    <div class="empty-title">No se encontraron usuarios</div>
                    <div class="empty-description">Ajusta los filtros o crea un nuevo usuario</div>
                  </div>
                </td>
              </tr>
              <tr v-for="user in users" :key="user.id" class="table-row">
                <td class="table-cell">
                  <div class="user-info w-full" style="width:100%;">
                    <el-avatar :size="48" :src="user.avatar_url" class="user-avatar !ml-auto">
                      {{ user.first_name[0] }}{{ user.last_name[0] }}
                    </el-avatar>
                    <div class="user-details">
                      <div class="user-name">{{ user.first_name }} {{ user.last_name }}</div>
                      <div class="user-email">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="table-cell">
                  <el-tag type="primary" class="role-tag">{{ user.role_name }}</el-tag>
                </td>
                <td class="table-cell">
                  <el-tag
                    :type="user.is_active ? 'success' : 'danger'"
                    class="status-tag"
                  >
                    <el-icon class="status-icon">
                      <Check v-if="user.is_active" />
                      <Close v-else />
                    </el-icon>
                    {{ user.is_active ? 'Activo' : 'Inactivo' }}
                  </el-tag>
                </td>
                <td class="table-cell">
                  <div class="date-info">
                    <div class="date-primary">{{ formatDate(user.created_at) }}</div>
                    <div class="date-relative">{{ formatDateRelative(user.created_at) }}</div>
                  </div>
                </td>
                <td class="table-cell">
                  <div class="action-buttons">
                    <el-tooltip content="Editar" placement="top">
                      <el-button
                        size="small"
                        @click="editUser(user)"
                        class="action-btn edit"
                      >
                        <el-icon><Edit /></el-icon>
                      </el-button>
                    </el-tooltip>
                    <el-tooltip content="Cambiar contraseña" placement="top">
                      <el-button
                        size="small"
                        @click="changePassword(user)"
                        class="action-btn password"
                      >
                        <el-icon><Key /></el-icon>
                      </el-button>
                    </el-tooltip>
                    <el-tooltip content="Desactivar" placement="top">
                      <el-button
                        v-if="user.id !== currentUser.id"
                        size="small"
                        @click="toggleUserStatus(user)"
                        :class="user.is_active ? 'action-btn deactivate' : 'action-btn activate'"
                      >
                        <el-icon v-if="user.is_active"><Close /></el-icon>
                        <el-icon v-else><Check /></el-icon>
                      </el-button>
                    </el-tooltip>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginación -->
        <div v-if="pagination.total > pagination.limit" class="pagination-section">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.limit"
            :page-sizes="[10, 20, 50]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="fetchUsers"
            @current-change="fetchUsers"
            class="custom-pagination"
          />
        </div>
      </div>
    </div>

    <!-- Dialog de crear/editar usuario -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingUser ? 'Editar Usuario' : 'Crear Usuario'"
      width="600px"
      @close="resetForm"
      class="custom-dialog"
    >
      <div class="dialog-content">
        <el-form
          ref="userFormRef"
          :model="userForm"
          :rules="userRules"
          label-width="80px"
          class="user-form"
        >
          <div class="form-grid">
            <el-form-item label="Nombres" prop="firstName" class="form-item">
              <el-input
                v-model="userForm.firstName"
                placeholder="Nombres del usuario"
                class="form-input"
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="Apellidos" prop="lastName" class="form-item">
              <el-input
                v-model="userForm.lastName"
                placeholder="Apellidos del usuario"
                class="form-input"
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="Email" prop="email" class="form-item full-width">
              <el-input
                v-model="userForm.email"
                type="email"
                placeholder="Correo electrónico"
                class="form-input"
              >
                <template #prefix>
                  <el-icon><Message /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item v-if="!editingUser" label="Contraseña" prop="password" class="form-item full-width">
              <el-input
                v-model="userForm.password"
                type="password"
                placeholder="Contraseña"
                show-password
                class="form-input"
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="Rol" prop="roleId" class="form-item full-width">
              <el-select
                v-model="userForm.roleId"
                placeholder="Seleccionar rol"
                class="form-select"
              >
                <el-option
                  v-for="role in roles"
                  :key="role.id"
                  :label="role.name"
                  :value="role.id"
                >
                  <div class="option-content">
                    <el-icon class="option-icon" style="top: -18px;"><User /></el-icon>
                    <div class="option-details">
                      <div class="option-name">{{ role.name }}</div>
                      <div class="option-description">{{ role.description }}</div>
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item v-if="editingUser" label="Estado" class="form-item">
              <div class="status-switch">
                <el-switch
                  v-model="userForm.isActive"
                  active-text="Activo"
                  inactive-text="Inactivo"
                  :active-color="'#059669'"
                  :inactive-color="'#dc2626'"
                />
              </div>
            </el-form-item>
          </div>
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
            @click="handleSubmitUser"
            :loading="submitting"
            class="submit-btn"
          >
            <el-icon><Check /></el-icon>
            {{ editingUser ? 'Actualizar' : 'Crear' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Dialog de cambio de contraseña -->
    <el-dialog
      v-model="showPasswordDialog"
      title="Cambiar Contraseña"
      width="500px"
      class="custom-dialog"
    >
      <div class="dialog-content">
        <el-form
          ref="passwordFormRef"
          :model="passwordForm"
          :rules="passwordRules"
          label-width="140px"
          class="password-form flex flex-col gap-[8px]"
        >
          <el-form-item label="Nueva Contraseña" prop="newPassword" class="form-item">
            <el-input
              v-model="passwordForm.newPassword"
              type="password"
              placeholder="Nueva contraseña"
              show-password
              class="form-input"
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="Confirmar" prop="confirmPassword" class="form-item mt-3">
            <el-input
              v-model="passwordForm.confirmPassword"
              type="password"
              placeholder="Confirmar contraseña"
              show-password
              class="form-input"
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-actions">
          <el-button @click="showPasswordDialog = false" class="cancel-btn">
            <el-icon><Close /></el-icon>
            Cancelar
          </el-button>
          <el-button
            type="primary"
            @click="handleChangePassword"
            :loading="changingPassword"
            class="submit-btn"
          >
            <el-icon><Key /></el-icon>
            Cambiar Contraseña
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  User,
  TrendCharts,
  Check,
  Key,
  Close,
  Refresh,
  Search,
  Edit,
  Message,
  Lock
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'UserManagement',
  components: {
    Plus,
    User,
    TrendCharts,
    Check,
    Key,
    Close,
    Refresh,
    Search,
    Edit,
    Message,
    Lock
  },
  setup () {
    const store = useStore()

    const loading = ref(false)
    const submitting = ref(false)
    const changingPassword = ref(false)
    const showCreateDialog = ref(false)
    const showPasswordDialog = ref(false)
    const editingUser = ref(null)
    const selectedUser = ref(null)
    const users = ref([])
    const roles = ref([])

    const userFormRef = ref()
    const passwordFormRef = ref()

    const filters = reactive({
      search: '',
      roleId: null,
      status: null
    })

    const pagination = reactive({
      page: 1,
      limit: 20,
      total: 0
    })

    const userForm = reactive({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      roleId: null,
      isActive: true
    })

    const passwordForm = reactive({
      newPassword: '',
      confirmPassword: ''
    })

    const currentUser = computed(() => store.getters['auth/user'])

    const activeUsersCount = computed(() => {
      return users.value.filter(user => user.is_active).length
    })

    const inactiveUsersCount = computed(() => {
      return users.value.filter(user => !user.is_active).length
    })

    const getPercentage = (value, total) => {
      return total > 0 ? Math.round((value / total) * 100) : 0
    }

    const userRules = {
      firstName: [
        { required: true, message: 'Los nombres son requeridos', trigger: 'blur' },
        { min: 2, max: 50, message: 'Los nombres deben tener entre 2 y 50 caracteres', trigger: 'blur' }
      ],
      lastName: [
        { required: true, message: 'Los apellidos son requeridos', trigger: 'blur' },
        { min: 2, max: 50, message: 'Los apellidos deben tener entre 2 y 50 caracteres', trigger: 'blur' }
      ],
      email: [
        { required: true, message: 'El email es requerido', trigger: 'blur' },
        { type: 'email', message: 'Formato de email inválido', trigger: 'blur' }
      ],
      password: [
        { required: true, message: 'La contraseña es requerida', trigger: 'blur' },
        { min: 6, message: 'La contraseña debe tener al menos 6 caracteres', trigger: 'blur' }
      ],
      roleId: [
        { required: true, message: 'El rol es requerido', trigger: 'change' }
      ]
    }

    const passwordRules = {
      newPassword: [
        { required: true, message: 'La nueva contraseña es requerida', trigger: 'blur' },
        { min: 6, message: 'La contraseña debe tener al menos 6 caracteres', trigger: 'blur' }
      ],
      confirmPassword: [
        { required: true, message: 'Confirmar contraseña es requerido', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            if (value !== passwordForm.newPassword) {
              callback(new Error('Las contraseñas no coinciden'))
            } else {
              callback()
            }
          },
          trigger: 'blur'
        }
      ]
    }

    let searchTimeout = null

    const fetchUsers = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.page,
          limit: pagination.limit
        }

        if (filters.search) params.search = filters.search
        if (filters.roleId) params.role_id = filters.roleId
        if (filters.status) params.status = filters.status

        const response = await api.get('/users', { params })
        users.value = response.data.users.map(user => { return { ...user, roleId: user.role_id } })
        pagination.total = response.data.pagination.total
      } catch (error) {
        ElMessage.error('Error cargando usuarios')
      } finally {
        loading.value = false
      }
    }

    const fetchRoles = async () => {
      try {
        const response = await api.get('/users/roles')
        roles.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando roles')
      }
    }

    const handleSearch = () => {
      clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        pagination.page = 1
        fetchUsers()
      }, 500)
    }

    const clearFilters = () => {
      filters.search = ''
      filters.roleId = null
      filters.status = null
      pagination.page = 1
      fetchUsers()
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateRelative = (date) => {
      return dayjs(date).fromNow()
    }

    const editUser = (user) => {
      editingUser.value = user
      Object.assign(userForm, {
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        password: '',
        roleId: user.role_id,
        isActive: user.is_active
      })
      showCreateDialog.value = true
    }

    const changePassword = (user) => {
      selectedUser.value = user
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      showPasswordDialog.value = true
    }

    const toggleUserStatus = async (user) => {
      try {
        const action = user.is_active ? 'desactivar' : 'activar'
        await ElMessageBox.confirm(
          `¿Estás seguro de ${action} al usuario ${user.first_name} ${user.last_name}?`,
          'Confirmar acción',
          {
            confirmButtonText: 'Confirmar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.put(`/users/${user.id}`, {
          ...user,
          firstName: user.first_name,
          lastName: user.last_name,
          roleId: user.role_id,
          isActive: !user.is_active
        })

        ElMessage.success(`Usuario ${action} exitosamente`)
        fetchUsers()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error actualizando usuario')
        }
      }
    }

    const resetForm = () => {
      editingUser.value = null
      Object.assign(userForm, {
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        roleId: null,
        isActive: true
      })
    }

    const handleSubmitUser = async () => {
      try {
        const valid = await userFormRef.value.validate()
        if (!valid) return

        submitting.value = true

        const data = {
          firstName: userForm.firstName.trim(),
          lastName: userForm.lastName.trim(),
          email: userForm.email.trim(),
          roleId: userForm.roleId,
          isActive: userForm.isActive
        }

        if (!editingUser.value) {
          data.password = userForm.password
        }

        if (editingUser.value) {
          await api.put(`/users/${editingUser.value.id}`, data)
          ElMessage.success('Usuario actualizado exitosamente')
        } else {
          await api.post('/users', data)
          ElMessage.success('Usuario creado exitosamente')
        }

        showCreateDialog.value = false
        fetchUsers()
      } catch (error) {
        ElMessage.error(editingUser.value ? 'Error actualizando usuario' : 'Error creando usuario')
      } finally {
        submitting.value = false
      }
    }

    const handleChangePassword = async () => {
      try {
        const valid = await passwordFormRef.value.validate()
        if (!valid) return

        changingPassword.value = true

        await api.put(`/users/${selectedUser.value.id}/password`, {
          newPassword: passwordForm.newPassword
        })

        ElMessage.success('Contraseña cambiada exitosamente')
        showPasswordDialog.value = false
      } catch (error) {
        ElMessage.error('Error cambiando contraseña')
      } finally {
        changingPassword.value = false
      }
    }

    onMounted(() => {
      fetchUsers()
      fetchRoles()
    })

    return {
      loading,
      submitting,
      changingPassword,
      showCreateDialog,
      showPasswordDialog,
      editingUser,
      users,
      roles,
      userFormRef,
      passwordFormRef,
      filters,
      pagination,
      userForm,
      passwordForm,
      currentUser,
      activeUsersCount,
      inactiveUsersCount,
      getPercentage,
      userRules,
      passwordRules,
      fetchUsers,
      handleSearch,
      clearFilters,
      formatDate,
      formatDateRelative,
      editUser,
      changePassword,
      toggleUserStatus,
      resetForm,
      handleSubmitUser,
      handleChangePassword
    }
  }
}
</script>

<style scoped>
.user-management-container {
  max-width: 1800px;
  margin: 0 auto;
}

.user-management-header {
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

.stat-card.roles::before {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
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

.stat-card.roles .stat-icon-container {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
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

.search-container {
  flex: 1;
  max-width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.search-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.role-select,
.status-select {
  min-width: 150px;
}

.role-select :deep(.el-input__wrapper),
.status-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.role-select :deep(.el-input__wrapper):hover,
.status-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.role-select :deep(.el-input__wrapper.is-focus),
.status-select :deep(.el-input__wrapper.is-focus) {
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

.option-icon.active {
  color: #059669;
}

.option-icon.inactive {
  color: #dc2626;
}

.option-details {
  flex: 1;
}

.option-name {
  font-weight: 500;
  color: var(--warm-gray-900);
}

.option-description {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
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

.users-section {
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

.users-content {
  min-height: 400px;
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

.table-cell {
  padding: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
  vertical-align: top;
}

.empty-cell {
  text-align: center;
  padding: 3rem 2rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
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

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
  width: fit-content;
  margin: auto;
}

.user-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.user-email {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.role-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  font-weight: 500;
}

.status-tag {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 500;
}

.status-icon {
  font-size: 0.75rem;
}

.date-info {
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

.action-btn.edit {
  background: var(--wine-50);
  border: 1px solid var(--wine-200);
  color: var(--wine-600);
}

.action-btn.edit:hover {
  background: var(--wine-600);
  color: white;
}

.action-btn.password {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0369a1;
}

.action-btn.password:hover {
  background: #0369a1;
  color: white;
}

.action-btn.activate {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #16a34a;
}

.action-btn.activate:hover {
  background: #16a34a;
  color: white;
}

.action-btn.deactivate {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.action-btn.deactivate:hover {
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

.user-form,
.password-form {
  width: 100%;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  align-items: start;
}

.form-item {
  margin-bottom: 0;
}

.form-item.full-width {
  grid-column: 1 / -1;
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

.status-switch {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-200);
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

  .filters-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-controls {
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

  .table-container {
    overflow-x: auto;
  }

  .action-buttons {
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .dialog-content {
    padding: 1rem;
  }

  .dialog-actions {
    flex-direction: column-reverse;
    padding: 1rem;
  }

  .action-buttons button {
    margin-left: 0;
    margin: auto;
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
}

.el-tag {
  display: flex;
  width: fit-content;
  margin: auto;
}
</style>
