import api from '@/services/api'

const state = {
  convocations: [],
  currentConvocation: null,
  loading: false,
  pagination: {
    page: 1,
    limit: 20,
    total: 0
  }
}

const getters = {
  convocations: (state) => state.convocations,
  currentConvocation: (state) => state.currentConvocation,
  loading: (state) => state.loading,
  pagination: (state) => state.pagination
}

const mutations = {
  SET_CONVOCATIONS (state, convocations) {
    state.convocations = convocations
  },
  SET_CURRENT_CONVOCATION (state, convocation) {
    state.currentConvocation = convocation
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  },
  SET_PAGINATION (state, pagination) {
    state.pagination = { ...state.pagination, ...pagination }
  },
  ADD_CONVOCATION (state, convocation) {
    state.convocations.unshift(convocation)
  },
  UPDATE_CONVOCATION (state, updatedConvocation) {
    const index = state.convocations.findIndex((c) => c.id === updatedConvocation.id)
    if (index !== -1) {
      state.convocations.splice(index, 1, updatedConvocation)
    }
  },
  REMOVE_CONVOCATION (state, convocationId) {
    state.convocations = state.convocations.filter((c) => c.id !== convocationId)
  }
}

const actions = {
  async fetchConvocations ({ commit }, params = {}) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get('/convocations', { params })

      commit('SET_CONVOCATIONS', response.data.convocations)
      commit('SET_PAGINATION', response.data.pagination)

      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchConvocation ({ commit }, id) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get(`/convocations/${id}`)

      commit('SET_CURRENT_CONVOCATION', response.data)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createConvocation ({ commit }, convocationData) {
    try {
      const response = await api.post('/convocations', convocationData)
      commit('ADD_CONVOCATION', response.data.convocation)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async updatePlayerStatus ({ commit }, { convocationId, playerId, status }) {
    try {
      const response = await api.put(`/convocations/${convocationId}/players/${playerId}`, { status })
      return response.data
    } catch (error) {
      throw error
    }
  },

  async resendConvocation ({ commit }, { convocationId, playerIds }) {
    try {
      const response = await api.post(`/convocations/${convocationId}/resend`, { playerIds })
      return response.data
    } catch (error) {
      throw error
    }
  },

  async deleteConvocation ({ commit }, id) {
    try {
      await api.delete(`/convocations/${id}`)
      commit('REMOVE_CONVOCATION', id)
    } catch (error) {
      throw error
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
