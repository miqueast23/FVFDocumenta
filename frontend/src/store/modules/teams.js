import api from '@/services/api'

const state = {
  teams: [],
  currentTeam: null,
  loading: false,
  pagination: {
    page: 1,
    limit: 20,
    total: 0
  }
}

const getters = {
  teams: (state) => state.teams,
  currentTeam: (state) => state.currentTeam,
  loading: (state) => state.loading,
  pagination: (state) => state.pagination
}

const mutations = {
  SET_TEAMS (state, teams) {
    state.teams = teams
  },
  SET_CURRENT_TEAM (state, team) {
    state.currentTeam = team
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  },
  SET_PAGINATION (state, pagination) {
    state.pagination = { ...state.pagination, ...pagination }
  },
  ADD_TEAM (state, team) {
    state.teams.unshift(team)
  },
  UPDATE_TEAM (state, updatedTeam) {
    const index = state.teams.findIndex((t) => t.id === updatedTeam.id)
    if (index !== -1) {
      state.teams.splice(index, 1, updatedTeam)
    }
  },
  REMOVE_TEAM (state, teamId) {
    state.teams = state.teams.filter((t) => t.id !== teamId)
  }
}

const actions = {
  async fetchTeams ({ commit }, params = {}) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get('/teams', { params })

      commit('SET_TEAMS', response.data.teams)
      commit('SET_PAGINATION', response.data.pagination)

      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchTeam ({ commit }, id) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get(`/teams/${id}`)

      commit('SET_CURRENT_TEAM', response.data)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createTeam ({ commit }, teamData) {
    try {
      const response = await api.post('/teams', teamData)
      commit('ADD_TEAM', response.data.team)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async updateTeam ({ commit }, { id, data }) {
    try {
      const response = await api.put(`/teams/${id}`, data)
      commit('UPDATE_TEAM', response.data.team)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async deleteTeam ({ commit }, id) {
    try {
      await api.delete(`/teams/${id}`)
      commit('REMOVE_TEAM', id)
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
