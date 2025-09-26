import api from '@/services/api'

const state = {
  players: [],
  currentPlayer: null,
  loading: false,
  pagination: {
    page: 1,
    limit: 20,
    total: 0
  }
}

const getters = {
  players: (state) => state.players,
  currentPlayer: (state) => state.currentPlayer,
  loading: (state) => state.loading,
  pagination: (state) => state.pagination
}

const mutations = {
  SET_PLAYERS (state, players) {
    state.players = players
  },
  SET_CURRENT_PLAYER (state, player) {
    state.currentPlayer = player
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  },
  SET_PAGINATION (state, pagination) {
    state.pagination = { ...state.pagination, ...pagination }
  },
  ADD_PLAYER (state, player) {
    state.players.unshift(player)
  },
  UPDATE_PLAYER (state, updatedPlayer) {
    const index = state.players.findIndex((p) => p.id === updatedPlayer.id)
    if (index !== -1) {
      state.players.splice(index, 1, updatedPlayer)
    }
  },
  REMOVE_PLAYER (state, playerId) {
    state.players = state.players.filter((p) => p.id !== playerId)
  }
}

const actions = {
  async fetchPlayers ({ commit }, params = {}) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get('/players', { params })

      commit('SET_PLAYERS', response.data.players)
      commit('SET_PAGINATION', response.data.pagination)

      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchPlayer ({ commit }, id) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get(`/players/${id}`)

      commit('SET_CURRENT_PLAYER', response.data)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createPlayer ({ commit }, playerData) {
    try {
      const response = await api.post('/players', playerData)
      commit('ADD_PLAYER', response.data.player)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async updatePlayer ({ commit }, { id, data }) {
    try {
      const response = await api.put(`/players/${id}`, data)
      commit('UPDATE_PLAYER', response.data.player)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async deletePlayer ({ commit }, id) {
    try {
      await api.delete(`/players/${id}`)
      commit('REMOVE_PLAYER', id)
    } catch (error) {
      throw error
    }
  },

  async getSelectedPlayers ({ commit }, playerIds) {
    try {
      const response = await api.post('/players/selection', { playerIds })
      return response.data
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
