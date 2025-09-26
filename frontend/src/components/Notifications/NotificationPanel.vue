<template>
  <div class="notification-panel">
    <div class="notification-header">
      <div class="header-actions">
        <el-button
          type="text"
          size="small"
          @click="markAllAsRead"
          :disabled="unreadNotifications.length === 0"
        >
          Marcar todas como leídas
        </el-button>
      </div>
    </div>

    <div class="notification-list" v-loading="loading">
      <div v-if="notifications.length === 0" class="empty-state">
        <el-icon size="48"><Bell /></el-icon>
        <p>No hay notificaciones</p>
      </div>

      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification-item"
        :class="{ 'unread': !notification.is_read }"
        @click="markAsRead(notification)"
      >
        <div class="notification-icon">
          <el-icon v-if="notification.type === 'document_expiring'" color="#f56c6c">
            <Warning />
          </el-icon>
          <el-icon v-else-if="notification.type === 'convocation'" color="#409eff">
            <Message />
          </el-icon>
          <el-icon v-else color="#909399">
            <InfoFilled />
          </el-icon>
        </div>

        <div class="notification-content">
          <h4 class="notification-title">{{ notification.title }}</h4>
          <p class="notification-message">{{ notification.message }}</p>
          <span class="notification-time">{{ formatTime(notification.created_at) }}</span>
        </div>

        <div class="notification-actions">
          <el-button
            type="text"
            size="small"
            @click.stop="deleteNotification(notification.id)"
          >
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

export default {
  name: 'NotificationPanel',
  emits: ['close'],
  setup (props, { emit }) {
    const store = useStore()
    const loading = ref(false)

    const notifications = computed(() => store.getters['notifications/all'])
    const unreadNotifications = computed(() => store.getters['notifications/unread'])

    const formatTime = (timestamp) => {
      return dayjs(timestamp).fromNow()
    }

    const markAsRead = async (notification) => {
      if (!notification.is_read) {
        try {
          await store.dispatch('notifications/markAsRead', notification.id)
        } catch (error) {
          ElMessage.error('Error al marcar notificación como leída')
        }
      }
    }

    const markAllAsRead = async () => {
      try {
        loading.value = true
        await store.dispatch('notifications/markAllAsRead')
        ElMessage.success('Todas las notificaciones marcadas como leídas')
      } catch (error) {
        ElMessage.error('Error al marcar notificaciones como leídas')
      } finally {
        loading.value = false
      }
    }

    const deleteNotification = async (id) => {
      try {
        await store.dispatch('notifications/delete', id)
        ElMessage.success('Notificación eliminada')
      } catch (error) {
        ElMessage.error('Error al eliminar notificación')
      }
    }

    onMounted(() => {
      store.dispatch('notifications/fetchNotifications')
    })

    return {
      loading,
      notifications,
      unreadNotifications,
      formatTime,
      markAsRead,
      markAllAsRead,
      deleteNotification
    }
  }
}
</script>

<style lang="scss" scoped>
.notification-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.notification-header {
  padding: 16px 0;
  border-bottom: 1px solid #e4e7ed;

  .header-actions {
    text-align: right;
  }
}

.notification-list {
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #909399;

  .el-icon {
    margin-bottom: 16px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
}

.notification-item {
  display: flex;
  padding: 16px;
  border-bottom: 1px solid #f0f2f5;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f7fa;
  }

  &.unread {
    background-color: #ecf5ff;

    .notification-title {
      font-weight: 600;
    }
  }
}

.notification-icon {
  margin-right: 12px;
  flex-shrink: 0;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.notification-message {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
  word-wrap: break-word;
}

.notification-time {
  font-size: 12px;
  color: #909399;
}

.notification-actions {
  margin-left: 8px;
  flex-shrink: 0;
}

</style>
