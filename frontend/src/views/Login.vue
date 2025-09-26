<template>
  <div class="w-full max-w-md">
    <div class="card p-8">
      <div class="text-center mb-8">
        <h2 class="text-xl font-bold text-gray-900 mb-2 text-red-950">
          {{ appName || 'Sistema de Gestión' }}
        </h2>
        <p class="login-subtext">Iniciar Sesión</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        label-width="0"
        size="large"
        class="space-y-6"
      >
        <el-form-item prop="email">
          <el-input
            v-model="loginForm.email"
            placeholder="Correo electrónico"
            prefix-icon="User"
            type="email"
            class="input-field"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            placeholder="Contraseña"
            prefix-icon="Lock"
            type="password"
            show-password
            class="input-field"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="w-full btn-primary"
            :loading="loading"
            @click="handleLogin"
          >
            Iniciar Sesión
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

export default {
  name: 'Login',
  setup () {
    const store = useStore()
    const router = useRouter()
    const loginFormRef = ref()
    const loading = ref(false)

    const loginForm = reactive({
      email: '',
      password: ''
    })

    const rules = {
      email: [
        { required: true, message: 'El correo es requerido', trigger: 'blur' },
        { type: 'email', message: 'Formato de correo inválido', trigger: 'blur' }
      ],
      password: [
        { required: true, message: 'La contraseña es requerida', trigger: 'blur' },
        { min: 6, message: 'La contraseña debe tener al menos 6 caracteres', trigger: 'blur' }
      ]
    }

    const handleLogin = async () => {
      try {
        const valid = await loginFormRef.value.validate()
        if (!valid) return

        loading.value = true

        await store.dispatch('auth/login', {
          email: loginForm.email,
          password: loginForm.password
        })

        ElMessage.success('Inicio de sesión exitoso')
        router.push('/dashboard')
      } catch (error) {
        ElMessage.error(error.message || 'Error al iniciar sesión')
      } finally {
        loading.value = false
      }
    }

    const appName = import.meta.env.VITE_APP_NAME

    return {
      loginFormRef,
      loginForm,
      rules,
      loading,
      handleLogin,
      appName
    }
  },
  mounted: () => {
    document.getElementsByTagName('html')[0].classList.remove('dark-mode')
  }
}
</script>

<style scoped>
.login-subtext {
  color: var(--vinotinto-800);
}

.btn-primary {
  background-color: var(--vinotinto-800);
  border-color: var(--vinotinto-900);
}

.btn-primary:hover {
  background-color: var(--vinotinto-900);
  border-color: var(--vinotinto-900);
}
</style>
