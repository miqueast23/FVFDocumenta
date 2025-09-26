import api from '@/services/api'

const state = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false
}

const getters = {
  user: (state) => state.user,
  token: (state) => state.token,
  isAuthenticated: (state) => state.isAuthenticated,
  userRole: (state) => state.user?.role_name,
  userPermissions: (state) => state.user?.permissions || {}
}

const mutations = {
  SET_USER (state, user) {
    state.user = user
    state.isAuthenticated = !!user
  },
  SET_TOKEN (state, token) {
    state.token = token
    if (token) {
      localStorage.setItem('token', token)
      api.defaults.headers.common.Authorization = `Bearer ${token}`
    } else {
      localStorage.removeItem('token')
      delete api.defaults.headers.common.Authorization
    }
  },
  CLEAR_AUTH (state) {
    state.user = null
    state.token = null
    state.isAuthenticated = false
  }
}

const actions = {
  async login ({ commit }, credentials) {
    try {
      const response = await api.post('/auth/login', credentials)
      const { token, user } = response.data

      commit('SET_TOKEN', token)
      commit('SET_USER', user)

      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al iniciar sesión')
    }
  },

  async verifyToken ({ commit, state }) {
    if (!state.token) {
      throw new Error('No hay token')
    }

    try {
      const response = await api.get('/auth/verify')
      commit('SET_USER', response.data.user)
      return response.data
    } catch (error) {
      commit('CLEAR_AUTH')
      commit('SET_TOKEN', null)
      throw error
    }
  },

  async logout ({ commit }) {
    commit('CLEAR_AUTH')
    commit('SET_TOKEN', null)
  },

  async register ({ commit }, userData) {
    try {
      const response = await api.post('/auth/register', userData)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al registrar usuario')
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
