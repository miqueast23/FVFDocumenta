<template>
  <div class="calendar-container">
    <!-- Header -->
    <div class="calendar-header">
      <div class="header-content">
        <h1 class="page-title">Calendario de Vencimientos</h1>
        <p class="page-subtitle">Calendario de documentos próximos a vencer</p>
      </div>
    </div>

    <!-- Controles del calendario -->
    <div class="calendar-controls">
      <div class="controls-content">
        <div class="flex gap-4 w-full">
          <el-select v-model="filters.view" @change="handleViewChange" class="view-select">
            <el-option label="Mes" value="month" />
            <el-option label="Semana" value="week" />
            <el-option label="Día" value="day" />
          </el-select>

          <el-select
            v-model="filters.documentTypeId"
            placeholder="Tipo de documento"
            clearable
            @change="fetchCalendarData"
            class="type-select"
          >
            <el-option
              v-for="type in documentTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </div>

      </div>
    </div>

    <!-- Leyenda -->
    <div class="legend-section">
      <div class="legend-content">
        <div class="legend-item">
          <div class="legend-color critical"></div>
          <span class="legend-text">Crítico (≤ 15 días)</span>
        </div>
        <div class="legend-item">
          <div class="legend-color warning"></div>
          <span class="legend-text">Advertencia (≤ 2 meses)</span>
        </div>
        <div class="legend-item">
          <div class="legend-color info"></div>
          <span class="legend-text">Información (≤ 4 meses)</span>
        </div>
        <div class="legend-item">
          <div class="legend-color expired"></div>
          <span class="legend-text">Vencido</span>
        </div>
      </div>
    </div>

    <!-- Calendario -->
    <div class="calendar-main">
      <div v-loading="loading" class="calendar-wrapper">
        <div class="calendar-title-section flex justify-between">
          <h2 class="current-period-title">{{ currentPeriodTitle }}</h2>

          <div class="controls-right justify-end">
            <el-button @click="goToToday" class="today-btn">
              <el-icon><Calendar /></el-icon>
              Hoy
            </el-button>
            <div class="navigation-controls">
              <el-button @click="previousPeriod" class="nav-btn">
                <el-icon><ArrowLeft /></el-icon>
              </el-button>
              <el-button @click="nextPeriod" class="nav-btn">
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </div>
        </div>

        <!-- Vista de mes -->
        <div v-if="filters.view === 'month'" class="month-view">
          <div v-if="false" class="weekdays-header">

          </div>

          <div class="month-grid">
            <div v-for="day in weekDays" :key="day" class="weekday-cell">
              {{ day }}
            </div>
            <div
              v-for="day in calendarDays"
              :key="day.date"
              class="day-cell"
              :class="{
                'day-other-month': !day.isCurrentMonth,
                'day-today': day.isToday
              }"
            >
              <div class="day-number">{{ day.day }}</div>

              <div class="day-events">
                <div
                  v-for="event in day.events.slice(0, 3)"
                  :key="event.id"
                  class="event-item"
                  :class="getEventClass(event)"
                  @click="showEventDetails(event)"
                >
                  <div class="event-title">{{ event.title }}</div>
                </div>
                <div v-if="day.events.length > 3" class="more-events">
                  +{{ day.events.length - 3 }} más
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Vista de semana -->
        <div v-else-if="filters.view === 'week'" class="week-view">
          <div class="week-header">
            <div class="time-column"></div>
            <div v-for="day in weekCalendarDays" :key="day.date" class="week-day-header">
              <div class="week-day-name">{{ weekDays[new Date(day.date).getDay()] }}</div>
              <div class="week-day-number" :class="{ 'today': day.isToday }">{{ day.day }}</div>
            </div>
          </div>

          <div class="week-content">
            <div class="time-column">
              <div class="all-day-label">Todo el día</div>
            </div>
            <div
              v-for="day in weekCalendarDays"
              :key="day.date"
              class="week-day-column"
              :class="{ 'today-column': day.isToday }"
            >
              <div class="week-day-events">
                <div
                  v-for="event in day.events"
                  :key="event.id"
                  class="week-event-item"
                  :class="getEventClass(event)"
                  @click="showEventDetails(event)"
                >
                  <div class="week-event-title">{{ event.title }}</div>
                  <div class="week-event-player">{{ event.playerName }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Vista de día -->
        <div v-else class="day-view">
          <div class="day-view-header">
            <h3 class="day-view-title">
              {{ formatDate(currentDate, 'dddd, DD [de] MMMM [de] YYYY') }}
            </h3>
          </div>

          <div class="day-events-list">
            <div
              v-for="event in dayEvents"
              :key="event.id"
              class="day-event-card"
              :class="getEventClass(event, true)"
              @click="showEventDetails(event)"
            >
              <div class="day-event-content">
                <div class="day-event-header">
                  <div class="day-event-info">
                    <div class="day-event-title">{{ event.title }}</div>
                    <div class="day-event-player">{{ event.playerName }}</div>
                  </div>
                  <div class="day-event-status">
                    <el-tag
                      :type="getEventTagType(event)"
                      class="status-tag"
                    >
                      {{ event.daysUntilExpiration }} días
                    </el-tag>
                  </div>
                </div>
                <div class="day-event-details">
                  <div class="event-detail">
                    <el-icon class="detail-icon"><User /></el-icon>
                    <span>{{ event.teamName || 'Sin equipo' }}</span>
                  </div>
                  <div class="event-detail">
                    <el-icon class="detail-icon"><Calendar /></el-icon>
                    <span>Vence: {{ formatDate(event.expirationDate) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="dayEvents.length === 0" class="empty-day">
              <el-icon class="empty-icon"><Calendar /></el-icon>
              <div class="empty-title">No hay documentos que venzan hoy</div>
              <div class="empty-subtitle">Selecciona otra fecha para ver más eventos</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog de detalles del evento -->
    <el-dialog
      v-model="showEventDialog"
      :width="dialogWidth"
      :show-close="false"
      class="event-dialog"
      align-center
    >
      <template #header>
        <div class="dialog-header">
          <div class="dialog-title-section">
            <h3 class="dialog-title">Detalles del Documento</h3>
            <p class="dialog-subtitle">Información completa del vencimiento</p>
          </div>
          <button @click="showEventDialog = false" class="dialog-close-btn">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </template>

      <div v-if="selectedEvent" class="dialog-content">
        <div class="event-player-info">
          <el-avatar :size="60" :src="selectedEvent.playerPhoto" class="player-avatar">
            {{ selectedEvent.playerName[0] }}
          </el-avatar>
          <div class="player-details">
            <div class="player-name">{{ selectedEvent.playerName }}</div>
            <div class="player-team">{{ selectedEvent.teamName || 'Sin equipo' }}</div>
          </div>
        </div>

        <div class="event-details-grid">
          <div class="detail-item">
            <label class="detail-label">Documento</label>
            <div class="detail-value">{{ selectedEvent.documentType }}</div>
          </div>
          <div class="detail-item">
            <label class="detail-label">Fecha de Vencimiento</label>
            <div class="detail-value">{{ formatDate(selectedEvent.expirationDate) }}</div>
          </div>
          <div class="detail-item">
            <label class="detail-label">Días Restantes</label>
            <div class="detail-value">
              <el-tag
                :type="getEventTagType(selectedEvent)"
                class="days-tag"
              >
                {{ selectedEvent.daysUntilExpiration }} días
              </el-tag>
            </div>
          </div>
          <div class="detail-item">
            <label class="detail-label">Estado</label>
            <div class="detail-value">
              <el-tag
                v-if="selectedEvent.daysUntilExpiration < 0"
                type="danger"
                class="status-tag"
              >
                Vencido
              </el-tag>
              <el-tag
                v-else-if="selectedEvent.daysUntilExpiration <= 15"
                type="danger"
                class="status-tag"
              >
                Crítico
              </el-tag>
              <el-tag
                v-else-if="selectedEvent.daysUntilExpiration <= 60"
                type="warning"
                class="status-tag"
              >
                Advertencia
              </el-tag>
              <el-tag
                v-else
                type="info"
                class="status-tag"
              >
                Normal
              </el-tag>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showEventDialog = false" class="cancel-btn">
            Cerrar
          </el-button>
          <el-button @click="viewPlayer" class="view-btn">
            <el-icon><User /></el-icon>
            Ver Jugador
          </el-button>
          <el-button @click="sendReminder" class="reminder-btn">
            <el-icon><Message /></el-icon>
            Enviar Recordatorio
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  Close,
  User,
  Message
} from '@element-plus/icons-vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import weekday from 'dayjs/plugin/weekday'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import 'dayjs/locale/es'

dayjs.extend(weekday)
dayjs.extend(weekOfYear)
dayjs.locale('es')

export default {
  name: 'DocumentsCalendar',
  components: {
    Calendar,
    ArrowLeft,
    ArrowRight,
    Close,
    User,
    Message
  },
  setup () {
    const router = useRouter()

    const loading = ref(false)
    const showEventDialog = ref(false)
    const selectedEvent = ref(null)
    const currentDate = ref(dayjs())
    const documents = ref([])
    const documentTypes = ref([])

    const filters = reactive({
      view: 'month',
      documentTypeId: null
    })

    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

    const dialogWidth = computed(() => {
      return window.innerWidth < 768 ? '95%' : '600px'
    })

    const currentPeriodTitle = computed(() => {
      switch (filters.view) {
      case 'month':
        return currentDate.value.format('MMMM YYYY')
      case 'week':
        const startOfWeek = currentDate.value.startOf('week')
        const endOfWeek = currentDate.value.endOf('week')
        return `${startOfWeek.format('DD MMM')} - ${endOfWeek.format('DD MMM YYYY')}`
      case 'day':
        return currentDate.value.format('dddd, DD [de] MMMM [de] YYYY')
      default:
        return ''
      }
    })

    const calendarDays = computed(() => {
      const startOfMonth = currentDate.value.startOf('month')
      const endOfMonth = currentDate.value.endOf('month')
      const startOfCalendar = startOfMonth.startOf('week')
      const endOfCalendar = endOfMonth.endOf('week')

      const days = []
      let current = startOfCalendar

      while (current.isBefore(endOfCalendar) || current.isSame(endOfCalendar, 'day')) {
        const dayEvents = getEventsForDate(current)

        days.push({
          date: current.format('YYYY-MM-DD'),
          day: current.date(),
          isCurrentMonth: current.isSame(currentDate.value, 'month'),
          isToday: current.isSame(dayjs(), 'day'),
          events: dayEvents
        })

        current = current.add(1, 'day')
      }

      return days
    })

    const weekCalendarDays = computed(() => {
      const startOfWeek = currentDate.value.startOf('week')
      const days = []

      for (let i = 0; i < 7; i++) {
        const day = startOfWeek.add(i, 'day')
        const dayEvents = getEventsForDate(day)

        days.push({
          date: day.format('YYYY-MM-DD'),
          day: day.date(),
          isToday: day.isSame(dayjs(), 'day'),
          events: dayEvents
        })
      }

      return days
    })

    const dayEvents = computed(() => {
      return getEventsForDate(currentDate.value)
    })

    const getEventsForDate = (date) => {
      return documents.value
        .filter(doc => dayjs(doc.expiration_date).isSame(date, 'day'))
        .map(doc => ({
          id: doc.id,
          title: doc.document_type_name,
          playerName: `${doc.first_name} ${doc.last_name}`,
          playerPhoto: doc.player_photo,
          teamName: doc.team_name,
          documentType: doc.document_type_name,
          expirationDate: doc.expiration_date,
          daysUntilExpiration: doc.days_until_expiration,
          playerId: doc.player_id
        }))
    }

    const fetchCalendarData = async () => {
      try {
        loading.value = true
        const response = await api.get('/documents/expiring?days=365' + (filters.documentTypeId ? `&type=${filters.documentTypeId}` : ''))
        documents.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando datos del calendario')
      } finally {
        loading.value = false
      }
    }

    const fetchDocumentTypes = async () => {
      try {
        const response = await api.get('/documents/types')
        documentTypes.value = response.data
      } catch (error) {
        console.error('Error cargando tipos de documentos:', error)
      }
    }

    const handleViewChange = () => {
      // Lógica adicional si es necesaria al cambiar la vista
    }

    const goToToday = () => {
      currentDate.value = dayjs()
    }

    const previousPeriod = () => {
      switch (filters.view) {
      case 'month':
        currentDate.value = currentDate.value.subtract(1, 'month')
        break
      case 'week':
        currentDate.value = currentDate.value.subtract(1, 'week')
        break
      case 'day':
        currentDate.value = currentDate.value.subtract(1, 'day')
        break
      }
    }

    const nextPeriod = () => {
      switch (filters.view) {
      case 'month':
        currentDate.value = currentDate.value.add(1, 'month')
        break
      case 'week':
        currentDate.value = currentDate.value.add(1, 'week')
        break
      case 'day':
        currentDate.value = currentDate.value.add(1, 'day')
        break
      }
    }

    const getEventClass = (event, isLarge = false) => {
      const baseClass = isLarge ? 'event-large' : 'event-small'

      if (event.daysUntilExpiration < 0) {
        return `${baseClass} event-expired`
      } else if (event.daysUntilExpiration <= 15) {
        return `${baseClass} event-critical`
      } else if (event.daysUntilExpiration <= 60) {
        return `${baseClass} event-warning`
      } else {
        return `${baseClass} event-info`
      }
    }

    const getEventTagType = (event) => {
      if (event.daysUntilExpiration < 0) return 'info'
      if (event.daysUntilExpiration <= 15) return 'danger'
      if (event.daysUntilExpiration <= 60) return 'warning'
      return 'info'
    }

    const showEventDetails = (event) => {
      selectedEvent.value = event
      showEventDialog.value = true
    }

    const viewPlayer = () => {
      if (selectedEvent.value) {
        router.push(`/players/${selectedEvent.value.playerId}`)
        showEventDialog.value = false
      }
    }

    const sendReminder = async () => {
      try {
        ElMessage.success('Recordatorio enviado exitosamente')
        showEventDialog.value = false
      } catch (error) {
        ElMessage.error('Error enviando recordatorio')
      }
    }

    const formatDate = (date, format = 'DD/MM/YYYY') => {
      return dayjs(date).format(format)
    }

    onMounted(() => {
      fetchCalendarData()
      fetchDocumentTypes()
    })

    return {
      loading,
      showEventDialog,
      selectedEvent,
      currentDate,
      documents,
      documentTypes,
      filters,
      weekDays,
      dialogWidth,
      currentPeriodTitle,
      calendarDays,
      weekCalendarDays,
      dayEvents,
      fetchCalendarData,
      handleViewChange,
      goToToday,
      previousPeriod,
      nextPeriod,
      getEventClass,
      getEventTagType,
      showEventDetails,
      viewPlayer,
      sendReminder,
      formatDate
    }
  }
}
</script>

<style scoped>
.calendar-container {
  max-width: 1600px;
  margin: 0 auto;
}

.calendar-header {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.header-content {
  text-align: center;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 1rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.calendar-controls {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.controls-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.controls-left {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.today-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.today-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.navigation-controls {
  display: flex;
  gap: 0.5rem;
}

.nav-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.5rem;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.legend-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1rem 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.legend-content {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.legend-color {
  width: 1rem;
  height: 1rem;
  border-radius: 0.25rem;
}

.legend-color.critical {
  background: #ef4444;
}

.legend-color.warning {
  background: #f59e0b;
}

.legend-color.info {
  background: #3b82f6;
}

.legend-color.expired {
  background: var(--warm-gray-400);
}

.legend-text {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.calendar-main {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.calendar-wrapper {
  min-height: 600px;
}

.calendar-title-section {
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
  text-align: center;
}

.current-period-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
  text-transform: capitalize;
}

.month-view {
  padding: 1.5rem;
  overflow: auto;
}

.weekdays-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  margin-bottom: 1rem;
}

.weekday-cell {
  padding: 0.75rem;
  text-align: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  background: var(--warm-gray-100);
  background: #981f1f;
  color: white;
}

.weekday-cell:first-child {
  border-top-left-radius: 0.75rem;
}

.weekday-cell:nth-child(7) {
  border-top-right-radius: 0.75rem;
}

.month-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: var(--warm-gray-200);
  border-radius: 0.75rem;
}

.day-cell {
  min-height: 120px;
  padding: 0.75rem;
  background: white;
  transition: all 0.2s ease;
  cursor: pointer;
}

.day-cell:hover {
  background: var(--wine-50);
}

.day-cell.day-other-month {
  background: var(--warm-gray-50);
  color: var(--warm-gray-400);
}

.day-cell.day-today {
  background: linear-gradient(135deg, var(--wine-100), var(--wine-50));
  border: 2px solid var(--wine-300);
}

.day-number {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.5rem;
}

.day-other-month .day-number {
  color: var(--warm-gray-400);
}

.day-events {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.event-item {
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.event-item:hover {
  transform: translateX(2px);
}

.event-small.event-critical {
  background: #fef2f2;
  border-left-color: #ef4444;
  color: #991b1b;
}

.event-small.event-warning {
  background: #fffbeb;
  border-left-color: #f59e0b;
  color: #92400e;
}

.event-small.event-info {
  background: #eff6ff;
  border-left-color: #3b82f6;
  color: #1e40af;
}

.event-small.event-expired {
  background: var(--warm-gray-100);
  border-left-color: var(--warm-gray-400);
  color: var(--warm-gray-600);
}

.event-title {
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-events {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  font-style: italic;
  padding: 0.25rem 0.5rem;
}

.week-view {
  padding: 1.5rem;
}

.week-header {
  display: grid;
  grid-template-columns: 100px repeat(7, 1fr);
  gap: 1px;
  margin-bottom: 1rem;
  background: var(--warm-gray-200);
  border-radius: 0.75rem;
  overflow: hidden;
}

.time-column {
  background: var(--warm-gray-100);
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
}

.week-day-header {
  background: white;
  padding: 1rem;
  text-align: center;
}

.week-day-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
  margin-bottom: 0.25rem;
}

.week-day-number {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
}

.week-day-number.today {
  color: var(--wine-600);
  background: var(--wine-100);
  border-radius: 50%;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.week-content {
  display: grid;
  grid-template-columns: 100px repeat(7, 1fr);
  gap: 1px;
  background: var(--warm-gray-200);
  border-radius: 0.75rem;
  overflow: hidden;
}

.all-day-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.week-day-column {
  background: white;
  min-height: 150px;
  padding: 1rem;
}

.week-day-column.today-column {
  background: var(--wine-50);
}

.week-day-events {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.week-event-item {
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.week-event-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.week-event-title {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  margin-bottom: 0.25rem;
}

.week-event-player {
  font-size: 0.75rem;
  opacity: 0.8;
}

.day-view {
  padding: 1.5rem;
}

.day-view-header {
  text-align: center;
  margin-bottom: 2rem;
}

.day-view-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
  text-transform: capitalize;
}

.day-events-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.day-event-card {
  border-radius: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.day-event-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.event-large.event-critical {
  background: #fef2f2;
  border-color: #ef4444;
  border-left: 4px solid #ef4444;
}

.event-large.event-warning {
  background: #fffbeb;
  border-color: #f59e0b;
  border-left: 4px solid #f59e0b;
}

.event-large.event-info {
  background: #eff6ff;
  border-color: #3b82f6;
  border-left: 4px solid #3b82f6;
}

.event-large.event-expired {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
  border-left: 4px solid var(--warm-gray-400);
}

.day-event-content {
  padding: 1.5rem;
}

.day-event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.day-event-info {
  flex: 1;
}

.day-event-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.25rem;
}

.day-event-player {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.day-event-status {
  flex-shrink: 0;
}

.day-event-details {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.event-detail {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.detail-icon {
  color: var(--warm-gray-500);
}

.empty-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  color: var(--warm-gray-300);
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.empty-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
}

.event-dialog :deep(.el-dialog) {
  border-radius: 1rem;
  overflow: hidden;
}

.event-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
}

.event-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.event-dialog :deep(.el-dialog__footer) {
  padding: 0;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background: linear-gradient(135deg, var(--wine-50), var(--warm-gray-50));
  border-bottom: 1px solid var(--warm-gray-200);
}

.dialog-title-section {
  flex: 1;
}

.dialog-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.dialog-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.dialog-close-btn {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: var(--warm-gray-100);
  color: var(--warm-gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog-close-btn:hover {
  background: var(--warm-gray-200);
  color: var(--warm-gray-800);
}

.dialog-content {
  padding: 2rem;
}

.event-player-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
}

.player-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.player-details {
  flex: 1;
}

.player-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.25rem;
}

.player-team {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.event-details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
}

.detail-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.detail-value {
  font-size: 0.9375rem;
  color: var(--warm-gray-900);
  font-weight: 500;
}

.days-tag, .status-tag {
  border-radius: 0.5rem;
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  background: var(--warm-gray-50);
  border-top: 1px solid var(--warm-gray-200);
}

.cancel-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
}

.cancel-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.view-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
}

.view-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
}

.reminder-btn {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
  border-radius: 0.75rem;
}

.reminder-btn:hover {
  background: linear-gradient(135deg, #d97706, #b45309);
}

@media (max-width: 768px) {
  .controls-content {
    flex-direction: column;
    align-items: stretch;
  }

  .controls-left {
    flex-direction: column;
  }

  .controls-right {
    justify-content: space-between;
  }

  .legend-content {
    flex-direction: column;
    gap: 1rem;
  }

  .month-grid {
    gap: 0;
  }

  .day-cell {
    min-height: 80px;
    padding: 0.5rem;
  }

  .week-header,
  .week-content {
    grid-template-columns: 80px repeat(7, 1fr);
  }

  .time-column {
    padding: 0.5rem;
    font-size: 0.75rem;
  }

  .week-day-header {
    padding: 0.5rem;
  }

  .week-day-column {
    padding: 0.5rem;
    min-height: 100px;
  }

  .event-details-grid {
    grid-template-columns: 1fr;
  }

  .dialog-footer {
    flex-direction: column;
  }

  .day-cell {
    min-width: 52px;
  }
}
</style>
