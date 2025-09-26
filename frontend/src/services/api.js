import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor de request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor de response
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response

      switch (status) {
      case 401:
        localStorage.removeItem('token')
        router.push('/login')
        if (router.currentRoute.value.path != '/login') {
          ElMessage.error('Sesión expirada. Por favor, inicia sesión nuevamente.')
        }
        break
      case 403:
        ElMessage.error('No tienes permisos para realizar esta acción.')
        break
      case 404:
        ElMessage.error('Recurso no encontrado.')
        break
      case 422:
        if (data.errors && Array.isArray(data.errors)) {
          data.errors.forEach((err) => {
            ElMessage.error(err.msg || err.message)
          })
        } else {
          ElMessage.error(data.error || 'Error de validación.')
        }
        break
      case 500:
        ElMessage.error('Error interno del servidor.')
        break
      default:
        ElMessage.error(data.error || 'Ha ocurrido un error.')
      }
    } else if (error.request) {
      ElMessage.error('Error de conexión. Verifica tu conexión a internet.')
    } else {
      ElMessage.error('Error inesperado.')
    }

    return Promise.reject(error)
  }
)

export default api
