import api from '@/services/api'

const state = {
  notifications: [],
  unreadCount: 0,
  loading: false
}

const getters = {
  all: (state) => state.notifications,
  unread: (state) => state.notifications.filter((n) => !n.is_read),
  unreadCount: (state) => state.unreadCount,
  loading: (state) => state.loading
}

const mutations = {
  SET_NOTIFICATIONS (state, notifications) {
    state.notifications = notifications
  },
  SET_UNREAD_COUNT (state, count) {
    state.unreadCount = count
  },
  SET_LOADING (state, loading) {
    state.loading = loading
  },
  MARK_AS_READ (state, notificationId) {
    const notification = state.notifications.find((n) => n.id === notificationId)
    if (notification && !notification.is_read) {
      notification.is_read = true
      state.unreadCount = Math.max(0, state.unreadCount - 1)
    }
  },
  MARK_ALL_AS_READ (state) {
    state.notifications.forEach((n) => {
      n.is_read = true
    })
    state.unreadCount = 0
  },
  REMOVE_NOTIFICATION (state, notificationId) {
    const index = state.notifications.findIndex((n) => n.id === notificationId)
    if (index !== -1) {
      const notification = state.notifications[index]
      if (!notification.is_read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
      state.notifications.splice(index, 1)
    }
  },
  ADD_NOTIFICATION (state, notification) {
    state.notifications.unshift(notification)
    if (!notification.is_read) {
      state.unreadCount++
    }
  }
}

const actions = {
  async fetchNotifications ({ commit }, params = {}) {
    try {
      commit('SET_LOADING', true)
      const response = await api.get('/notifications', { params })
      commit('SET_NOTIFICATIONS', response.data.notifications)
      return response.data
    } catch (error) {
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchUnreadCount ({ commit }) {
    try {
      const response = await api.get('/notifications/unread-count')
      commit('SET_UNREAD_COUNT', response.data.count)
      return response.data.count
    } catch (error) {
      throw error
    }
  },

  async markAsRead ({ commit }, notificationId) {
    try {
      await api.put(`/notifications/${notificationId}/read`)
      commit('MARK_AS_READ', notificationId)
    } catch (error) {
      throw error
    }
  },

  async markAllAsRead ({ commit }) {
    try {
      await api.put('/notifications/read-all')
      commit('MARK_ALL_AS_READ')
    } catch (error) {
      throw error
    }
  },

  async delete ({ commit }, notificationId) {
    try {
      await api.delete(`/notifications/${notificationId}`)
      commit('REMOVE_NOTIFICATION', notificationId)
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
