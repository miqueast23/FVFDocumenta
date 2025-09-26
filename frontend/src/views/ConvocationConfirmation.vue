<template>
  <div class="convocation-response-container">
    <!-- Estado de carga -->
    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Cargando...</p>
    </div>

    <!-- Enlace inválido o expirado -->
    <div v-if="invalidLink" class="response-card error">
      <h2 class="mb-2"><el-icon class="stat-icon"><Warning /></el-icon> Enlace no válido</h2>
      <p>El enlace de confirmación es incorrecto o ha expirado.</p>
      <p>Por favor, contacta al administrador si crees que esto es un error.</p>
    </div>

    <!-- Respuesta pendiente -->
    <div v-else-if="responseStatus === 'pending'" class="response-card">
      <h1 class="font-bold">Confirmar Asistencia</h1>
      <p>Por favor, indica si asistirás al evento:</p>
      <br>
      <p><b>Título:</b> {{ convocation?.title }}</p>
      <p><b>Descripción:</b> {{ convocation?.description }}</p>
      <p><b>Fecha:</b> {{ new Date(convocation?.start_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'}) }} al {{ new Date(convocation?.end_date).toLocaleDateString([], {year: 'numeric', month: 'numeric', day: 'numeric'}) }}</p>
      <p><b>Hora:</b> {{ new Date('2025-01-01 ' + convocation?.convocation_time).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) }} </p>
      <p><b>Ubicación:</b> {{ convocation?.location }}</p>

      <div class="button-group">
        <button @click="confirmAttendance" class="btn confirm-btn" :disabled="processing">
          <span v-if="processing" class="button-spinner"></span>
          <span v-else>Confirmar Asistencia</span>
        </button>
        <button v-if="!convocation?.is_fifa_date" @click="showRejectionForm" class="btn reject-btn" :disabled="processing">
          Rechazar Convocatoria
        </button>
      </div>
    </div>

    <!-- Asistencia confirmada -->
    <div v-else-if="responseStatus === 'confirmed'" class="response-card success">
      <h2 class="mb-2"><el-icon class="stat-icon"><Check /></el-icon> Asistencia Confirmada</h2>
      <p>Has confirmado tu asistencia a esta convocatoria.</p>
      <p>Gracias por tu respuesta.</p>
    </div>

    <!-- Formulario de rechazo -->
    <div v-else-if="responseStatus === 'rejecting'" class="response-card">
      <h2>Motivo del Rechazo</h2>
      <p>Por favor, indícanos el motivo por el que no podrás asistir:</p>

      <form @submit.prevent="submitRejection">
        <div class="form-group">
          <textarea v-model="rejectionReason" class="form-control" rows="4" required
                    placeholder="Ej: Tengo un compromiso familiar, Estaré de viaje..."></textarea>
        </div>

        <div class="button-group">
          <button type="button" @click="cancelRejection" class="btn cancel-btn" :disabled="processing">
            Cancelar
          </button>
          <button type="submit" class="btn submit-btn" :disabled="processing">
            <span v-if="processing" class="button-spinner"></span>
            <span v-else>Enviar Motivo</span>
          </button>
        </div>
      </form>
    </div>

    <!-- Rechazo confirmado -->
    <div v-else-if="responseStatus === 'declined'" class="response-card info">
      <h2 class="mb-2"><el-icon class="stat-icon"><Close /></el-icon> Rechazo Registrado</h2>
      <p>Hemos registrado que no podrás asistir a esta convocatoria.</p>
      <p>Motivo proporcionado: <em>{{ rejectionReason }}</em></p>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  data () {
    return {
      loading: true,
      invalidLink: false,
      processing: false,
      responseStatus: 'pending',
      rejectionReason: '',
      convocationId: this.$route.params.id,
      convocation: null
    }
  },
  async created () {
    if (!this.convocationId) {
      this.invalidLink = true
      this.loading = false
      return
    }

    try {
      const response = await api.get(
        `/convocation-confirmation/${this.convocationId}/status`
      )

      const data = response.data

      this.convocation = data

      if (data.status == 'confirmed') {
        this.responseStatus = 'confirmed'
      } else if (data.status == 'declined') {
        this.responseStatus = 'declined'
        this.rejectionReason = data.reason
      } else if (data.status !== 'pending') {
        this.invalidLink = true
      } else {
        this.responseStatus = 'pending'
      }
    } catch (error) {
      console.error('Error verificando estado:', error)
      this.invalidLink = true
    } finally {
      this.loading = false
    }
  },
  methods: {
    async confirmAttendance () {
      this.processing = true
      try {
        const response = await api.put(
          `/convocation-confirmation/${this.convocationId}/status`,
          {
            status: 'confirmed'
          }
        )

        if (!response.data?.convocationPlayer?.id) {
          throw new Error('Error al confirmar asistencia')
        }

        this.responseStatus = 'confirmed'
      } catch (error) {
        console.error('Error confirmando asistencia:', error)
        alert('Ocurrió un error al confirmar tu asistencia. Por favor intenta nuevamente.')
      } finally {
        this.processing = false
      }
    },

    showRejectionForm () {
      this.responseStatus = 'rejecting'
    },

    cancelRejection () {
      this.responseStatus = 'pending'
      this.rejectionReason = ''
    },

    async submitRejection () {
      if (!this.rejectionReason.trim()) {
        alert('Por favor ingresa un motivo para el rechazo')
        return
      }

      this.processing = true
      try {
        const response = await api.put(
          `/convocation-confirmation/${this.convocationId}/status`,
          {
            status: 'declined',
            reason: this.rejectionReason
          }
        )

        if (!response.data?.convocationPlayer?.id) {
          throw new Error('Error al enviar rechazo')
        }

        this.responseStatus = 'declined'
      } catch (error) {
        console.error('Error enviando rechazo:', error)
        alert('Ocurrió un error al registrar tu rechazo. Por favor intenta nuevamente.')
      } finally {
        this.processing = false
      }
    }
  }
}
</script>

<style scoped>
.convocation-response-container {
  max-width: 600px;
  margin: 2rem auto;
  padding: 0 1rem;
  position: relative;
  min-height: 300px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #3498db;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.button-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top: 2px solid white;
  animation: spin 1s linear infinite;
}

.response-card {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.response-card.success {
  border-top: 4px solid #4CAF50;
}

.response-card.info {
  border-top: 4px solid #2196F3;
}

.response-card.error {
  border-top: 4px solid #f44336;
}

h2 {
  color: #333;
  margin-top: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.button-group {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
  justify-content: center;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  position: relative;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.confirm-btn {
  background-color: #4CAF50;
  color: white;
}

.confirm-btn:hover:not(:disabled) {
  background-color: #3e8e41;
}

.reject-btn {
  background-color: #f44336;
  color: white;
}

.reject-btn:hover:not(:disabled) {
  background-color: #d32f2f;
}

.cancel-btn {
  background-color: #e0e0e0;
}

.cancel-btn:hover:not(:disabled) {
  background-color: #bdbdbd;
}

.submit-btn {
  background-color: #2196F3;
  color: white;
}

.submit-btn:hover:not(:disabled) {
  background-color: #0b7dda;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
}

@media (max-width: 480px) {
  .button-group {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>
