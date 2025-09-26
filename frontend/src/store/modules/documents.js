import api from '@/services/api'

const state = {
  documents: [],
  documentTypes: [],
  expiringDocuments: [],
  loading: false
}

const getters = {
  documents: (state) => state.documents,
  documentTypes: (state) => state.documentTypes,
  expiringDocuments: (state) => state.expiringDocuments,
  loading: (state) => state.loading
}

const mutations = {
  SET_DOCUMENTS (state, documents) {
    state.documents = documents
  },
  SET_DOCUMENT_TYPES (state, types) {
    state.documentTypes = types
  },
  SET_EXPIRING_DOCUMENTS (state, documents) {
    state.expiringDocuments = documents
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  },
  ADD_DOCUMENT (state, document) {
    state.documents.unshift(document)
  },
  REMOVE_DOCUMENT (state, documentId) {
    state.documents = state.documents.filter((d) => d.id !== documentId)
  }
}

const actions = {
  async fetchDocumentTypes ({ commit }) {
    try {
      const response = await api.get('/documents/types')
      commit('SET_DOCUMENT_TYPES', response.data)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async fetchPlayerDocuments ({ commit }, playerId) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get(`/documents/player/${playerId}`)
      commit('SET_DOCUMENTS', response.data)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async uploadDocument ({ commit }, { formData }) {
    try {
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      commit('ADD_DOCUMENT', response.data.document)
      return response.data
    } catch (error) {
      throw error
    }
  },

  async deleteDocument ({ commit }, documentId) {
    try {
      await api.delete(`/documents/${documentId}`)
      commit('REMOVE_DOCUMENT', documentId)
    } catch (error) {
      throw error
    }
  },

  async fetchExpiringDocuments ({ commit }, days = 30) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get(`/documents/expiring?days=${days}`)
      commit('SET_EXPIRING_DOCUMENTS', response.data)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async downloadMultipleDocuments ({ commit }, playerIds) {
    try {
      const response = await api.post('/documents/download-multiple', { playerIds }, { responseType: 'blob' })
      return response.data
    } catch (error) {
      throw error
    }
  },

  async createDocumentType ({ commit }, typeData) {
    try {
      const response = await api.post('/documents/types', typeData)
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
