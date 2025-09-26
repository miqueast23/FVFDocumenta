<template>
  <el-dialog
    v-model="visible"
    title="Acciones Masivas"
    width="600px"
    @close="$emit('update:modelValue', false)"
  >
    <div class="bulk-actions">
      <div class="selected-info">
        <p>Has seleccionado <strong>{{ selectedPlayers.length }}</strong> jugadores</p>
      </div>

      <el-divider />

      <div class="action-buttons">
        <el-button
          type="primary"
          @click="showConvocationDialog = true"
          :disabled="selectedPlayers.length === 0"
        >
          <el-icon><Message /></el-icon>
          Crear Convocatoria
        </el-button>

        <el-button
          type="success"
          @click="downloadDocuments"
          :loading="downloadingDocs"
          :disabled="selectedPlayers.length === 0"
        >
          <el-icon><Download /></el-icon>
          Descargar Documentos
        </el-button>

        <el-button
          type="info"
          @click="exportPlayerData"
          :disabled="selectedPlayers.length === 0"
        >
          <el-icon><DocumentCopy /></el-icon>
          Exportar Datos
        </el-button>
      </div>

      <!-- Lista de jugadores seleccionados -->
      <el-divider />

      <div class="selected-players">
        <h4>Jugadores Seleccionados:</h4>
        <div class="player-list">
          <div
            v-for="player in selectedPlayers"
            :key="player.id"
            class="player-item"
          >
            <el-avatar :size="32" :src="player.photo_url">
              {{ player.first_name[0] }}{{ player.last_name[0] }}
            </el-avatar>
            <div class="player-info">
              <span class="name">{{ player.first_name }} {{ player.last_name }}</span>
              <span class="team">{{ player.team_name || 'Sin equipo' }}</span>
            </div>
            <div class="player-stats">
              <el-tag size="small">{{ player.document_count }} docs</el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog de convocatoria -->
    <ConvocationQuickForm
      v-model="showConvocationDialog"
      :selected-players="selectedPlayers"
      @created="handleConvocationCreated"
    />
  </el-dialog>
</template>

<script>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import ConvocationQuickForm from '@/components/Convocations/ConvocationQuickForm.vue'
import api from '@/services/api'

export default {
  name: 'BulkActionsDialog',
  components: {
    ConvocationQuickForm
  },
  props: {
    modelValue: Boolean,
    selectedPlayers: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue', 'action-completed'],
  setup (props, { emit }) {
    const downloadingDocs = ref(false)
    const showConvocationDialog = ref(false)

    const visible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const downloadDocuments = async () => {
      try {
        downloadingDocs.value = true

        const playerIds = props.selectedPlayers.map(p => p.id)
        const response = await api.post('/documents/download-multiple',
          { playerIds },
          { responseType: 'blob' }
        )

        // Crear y descargar archivo
        const blob = new Blob([response.data], { type: 'application/zip' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `documentos-jugadores-${new Date().toISOString().split('T')[0]}.zip`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Documentos descargados exitosamente')
        emit('action-completed')
      } catch (error) {
        ElMessage.error('Error descargando documentos')
      } finally {
        downloadingDocs.value = false
      }
    }

    const exportPlayerData = () => {
      try {
        const data = props.selectedPlayers.map(player => ({
          CI: player.ci,
          Nombre: player.first_name,
          Apellido: player.last_name,
          Email: player.email,
          Teléfono: player.phone,
          Equipo: player.team_name,
          Posición: player.position,
          'Número de Camiseta': player.jersey_number,
          'Documentos Cargados': player.document_count
        }))

        const csv = convertToCSV(data)
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `jugadores-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Datos exportados exitosamente')
        emit('action-completed')
      } catch (error) {
        ElMessage.error('Error exportando datos')
      }
    }

    const convertToCSV = (data) => {
      if (!data.length) return ''

      const headers = Object.keys(data[0])
      const csvContent = [
        headers.join(','),
        ...data.map(row =>
          headers.map(header => {
            const value = row[header] || ''
            return `"${value.toString().replace(/"/g, '""')}"`
          }).join(',')
        )
      ].join('\n')

      return csvContent
    }

    const handleConvocationCreated = () => {
      showConvocationDialog.value = false
      ElMessage.success('Convocatoria creada exitosamente')
      emit('action-completed')
    }

    return {
      visible,
      downloadingDocs,
      showConvocationDialog,
      downloadDocuments,
      exportPlayerData,
      handleConvocationCreated
    }
  }
}
</script>

<style lang="scss" scoped>
.bulk-actions {
  .selected-info {
    text-align: center;
    margin-bottom: 16px;

    p {
      margin: 0;
      color: #606266;
    }
  }

  .action-buttons {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .selected-players {
    h4 {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 16px;
    }

    .player-list {
      max-height: 300px;
      overflow-y: auto;
    }

    .player-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f2f5;

      &:last-child {
        border-bottom: none;
      }

      .player-info {
        flex: 1;
        min-width: 0;

        .name {
          display: block;
          font-weight: 500;
          color: #303133;
        }

        .team {
          display: block;
          font-size: 12px;
          color: #909399;
          margin-top: 2px;
        }
      }

      .player-stats {
        flex-shrink: 0;
      }
    }
  }
}
</style>
