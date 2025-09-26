<template>
  <div class="profile-container">
    <!-- Header -->
    <div class="profile-header">
      <div class="header-content">
        <h1 class="page-title">Mi Perfil</h1>
        <p class="page-subtitle">Gestiona tu información personal y configuración</p>
      </div>
    </div>

    <div class="profile-content">
      <div class="profile-grid">
        <!-- Información del perfil -->
        <div class="profile-main">
          <!-- Información Personal -->
          <div class="info-card">
            <div class="card-header">
              <h3 class="section-title">Información Personal</h3>
              <el-icon class="section-icon"><User /></el-icon>
            </div>

            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-position="top"
              v-loading="loading"
              class="profile-form"
            >
              <div class="form-grid">
                <el-form-item label="Nombres" prop="firstName" class="form-item">
                  <el-input
                    v-model="profileForm.firstName"
                    placeholder="Nombres"
                    class="form-input"
                    size="large"
                  />
                </el-form-item>

                <el-form-item label="Apellidos" prop="lastName" class="form-item">
                  <el-input
                    v-model="profileForm.lastName"
                    placeholder="Apellidos"
                    class="form-input"
                    size="large"
                  />
                </el-form-item>
              </div>

              <el-form-item label="Email" prop="email" class="form-item">
                <el-input
                  v-model="profileForm.email"
                  type="email"
                  placeholder="Correo electrónico"
                  class="form-input"
                  size="large"
                />
              </el-form-item>

              <div class="form-actions">
                <el-button
                  type="primary"
                  @click="updateProfile"
                  :loading="updatingProfile"
                  class="update-btn"
                  size="large"
                >
                  <el-icon v-if="!updatingProfile"><Check /></el-icon>
                  Actualizar Información
                </el-button>
              </div>
            </el-form>
          </div>

          <!-- Cambio de contraseña -->
          <div class="password-card">
            <div class="card-header">
              <h3 class="section-title">Cambiar Contraseña</h3>
              <el-icon class="section-icon"><Lock /></el-icon>
            </div>

            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-position="top"
              class="password-form"
            >
              <el-form-item label="Contraseña Actual" prop="currentPassword" class="form-item">
                <el-input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  placeholder="Contraseña actual"
                  show-password
                  class="form-input"
                  size="large"
                />
              </el-form-item>

              <div class="form-grid">
                <el-form-item label="Nueva Contraseña" prop="newPassword" class="form-item">
                  <el-input
                    v-model="passwordForm.newPassword"
                    type="password"
                    placeholder="Nueva contraseña"
                    show-password
                    class="form-input"
                    size="large"
                  />
                </el-form-item>

                <el-form-item label="Confirmar Contraseña" prop="confirmPassword" class="form-item">
                  <el-input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    placeholder="Confirmar nueva contraseña"
                    show-password
                    class="form-input"
                    size="large"
                  />
                </el-form-item>
              </div>

              <div class="form-actions">
                <el-button
                  @click="changePassword"
                  :loading="changingPassword"
                  class="password-btn"
                  size="large"
                >
                  <el-icon v-if="!changingPassword"><Key /></el-icon>
                  Cambiar Contraseña
                </el-button>
              </div>
            </el-form>
          </div>
        </div>

        <!-- Información adicional -->
        <div class="profile-sidebar">
          <!-- Avatar y rol -->
          <div class="avatar-card">
            <div class="avatar-container">
              <el-avatar :size="100" :src="user?.avatar_url" class="user-avatar">
                {{ userInitials }}
              </el-avatar>
              <div class="avatar-status">
                <el-tag type="success" class="status-tag">Activo</el-tag>
              </div>
            </div>
            <div class="user-info">
              <h4 class="user-name">{{ user?.first_name }} {{ user?.last_name }}</h4>
              <p class="user-email">{{ user?.email }}</p>
              <el-tag class="role-tag">{{ user?.role_name }}</el-tag>
            </div>
          </div>

          <!-- Información de la cuenta -->
          <div class="account-card">
            <h4 class="card-title">Información de la Cuenta</h4>
            <div class="account-info">
              <div class="info-row">
                <span class="info-label">Rol</span>
                <span class="info-value">{{ user?.role_name }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Fecha de Registro</span>
                <span class="info-value">{{ formatDate(user?.created_at) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Última Actualización</span>
                <span class="info-value">{{ formatDate(user?.updated_at) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Estado</span>
                <el-tag type="success" size="small">Activo</el-tag>
              </div>
            </div>
          </div>

          <!-- Permisos -->
          <div class="permissions-card">
            <h4 class="card-title">Permisos del Usuario</h4>
            <div class="permissions-list">
              <div v-if="user?.permissions?.all" class="permission-item">
                <el-icon class="permission-icon success"><Check /></el-icon>
                <span class="permission-text">Administrador completo</span>
              </div>
              <template v-else>
                <div v-if="user?.permissions?.create" class="permission-item">
                  <el-icon class="permission-icon success"><Check /></el-icon>
                  <span class="permission-text">Crear registros</span>
                </div>
                <div v-if="user?.permissions?.read" class="permission-item">
                  <el-icon class="permission-icon success"><Check /></el-icon>
                  <span class="permission-text">Ver información</span>
                </div>
                <div v-if="user?.permissions?.update" class="permission-item">
                  <el-icon class="permission-icon success"><Check /></el-icon>
                  <span class="permission-text">Editar registros</span>
                </div>
                <div v-if="user?.permissions?.delete" class="permission-item">
                  <el-icon class="permission-icon success"><Check /></el-icon>
                  <span class="permission-text">Eliminar registros</span>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { User, Lock, Check, Key } from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'

export default {
  name: 'Profile',
  components: {
    User,
    Lock,
    Check,
    Key
  },
  setup () {
    const store = useStore()

    const loading = ref(false)
    const updatingProfile = ref(false)
    const changingPassword = ref(false)

    const profileFormRef = ref()
    const passwordFormRef = ref()

    const user = computed(() => store.getters['auth/user'])

    const userInitials = computed(() => {
      if (!user.value) return ''
      return `${user.value.first_name?.[0] || ''}${user.value.last_name?.[0] || ''}`
    })

    const profileForm = reactive({
      firstName: '',
      lastName: '',
      email: ''
    })

    const passwordForm = reactive({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })

    const profileRules = {
      firstName: [
        { required: true, message: 'Los nombres son requeridos', trigger: 'blur' }
      ],
      lastName: [
        { required: true, message: 'Los apellidos son requeridos', trigger: 'blur' }
      ],
      email: [
        { required: true, message: 'El email es requerido', trigger: 'blur' },
        { type: 'email', message: 'Formato de email inválido', trigger: 'blur' }
      ]
    }

    const passwordRules = {
      currentPassword: [
        { required: true, message: 'La contraseña actual es requerida', trigger: 'blur' }
      ],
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

    const loadUserData = () => {
      if (user.value) {
        Object.assign(profileForm, {
          firstName: user.value.first_name,
          lastName: user.value.last_name,
          email: user.value.email
        })
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const updateProfile = async () => {
      try {
        const valid = await profileFormRef.value.validate()
        if (!valid) return

        updatingProfile.value = true

        const data = {
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          email: profileForm.email
        }

        await api.put(`/users/${user.value.id}`, data)

        // Actualizar el usuario en el store
        await store.dispatch('auth/verifyToken')

        ElMessage.success('Perfil actualizado exitosamente')
      } catch (error) {
        ElMessage.error('Error actualizando perfil')
      } finally {
        updatingProfile.value = false
      }
    }

    const changePassword = async () => {
      try {
        const valid = await passwordFormRef.value.validate()
        if (!valid) return

        changingPassword.value = true

        await api.put(`/users/${user.value.id}/password`, {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })

        // Limpiar formulario
        Object.assign(passwordForm, {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })

        ElMessage.success('Contraseña cambiada exitosamente')
      } catch (error) {
        ElMessage.error('Error cambiando contraseña')
      } finally {
        changingPassword.value = false
      }
    }

    onMounted(() => {
      loadUserData()
    })

    return {
      loading,
      updatingProfile,
      changingPassword,
      profileFormRef,
      passwordFormRef,
      user,
      userInitials,
      profileForm,
      passwordForm,
      profileRules,
      passwordRules,
      formatDate,
      updateProfile,
      changePassword
    }
  }
}
</script>

<style scoped>
.profile-container {
  max-width: 1400px;
  margin: 0 auto;
}

.profile-header {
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

.profile-content {
  width: 100%;
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 1024px) {
  .profile-grid {
    grid-template-columns: 2fr 1fr;
  }
}

.profile-main {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-self: start;
}

.info-card, .password-card, .avatar-card, .account-card, .permissions-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.info-card:hover, .password-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.section-icon {
  color: var(--wine-600);
  font-size: 1.25rem;
}

.profile-form, .password-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.form-item {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--warm-gray-700);
  padding-bottom: 0.5rem;
  margin-bottom: 0.5rem;
}

.form-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.form-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

.update-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.update-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(199, 62, 62, 0.3);
}

.password-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.password-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.avatar-card {
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 1rem;
}

.user-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  border: 3px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.avatar-status {
  position: absolute;
  bottom: 0;
  right: 0;
}

.status-tag {
  border-radius: 9999px;
  font-size: 0.75rem;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.user-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.user-email {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.role-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  align-self: center;
}

.card-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 1rem;
}

.account-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.info-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-900);
}

.permissions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.permission-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.permission-icon {
  font-size: 1rem;
}

.permission-icon.success {
  color: #059669;
}

.permission-text {
  font-size: 0.875rem;
  color: var(--warm-gray-700);
}

@media (max-width: 768px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-actions {
    justify-content: stretch;
  }

  .update-btn, .password-btn {
    width: 100%;
  }
}
</style>
