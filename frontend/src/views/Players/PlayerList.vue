<template>
  <div class="player-management">
    <!-- Encabezado -->
    <div class="management-header">
      <div class="header-content">
        <h1 class="header-title">Gestión de Jugadores</h1>
        <p class="header-subtitle">Administra la información de todos los jugadores</p>
      </div>
      <el-button
        type="primary"
        class="add-player-btn"
        @click="$router.push('/players/create')"
        v-if="canCreate"
      >
        <el-icon><Plus /></el-icon>
        Agregar Jugador
      </el-button>
    </div>

    <!-- Filtros -->
    <div class="filter-section">
      <div class="filter-content">
        <div class="search-container">
          <el-input
            v-model="filters.search"
            placeholder="Buscar por nombre, CI..."
            prefix-icon="Search"
            clearable
            @input="handleSearch"
            class="search-input"
          />
        </div>

        <div class="filter-controls">
          <el-select
            v-model="filters.teamId"
            placeholder="Filtrar por equipo"
            clearable
            @change="fetchPlayers"
            class="team-select"
          >
            <el-option
              v-for="team in teams"
              :key="team.id"
              :label="`${team.name} (${team.category})`"
              :value="team.id"
            />
          </el-select>

          <div class="filter-actions">
            <el-button @click="clearFilters" class="clear-btn">
              <el-icon><Refresh /></el-icon>
              Limpiar
            </el-button>
            <el-button
              type="primary"
              @click="showBulkActions = true"
              :disabled="selectedPlayers.length === 0"
              class="bulk-actions-btn"
            >
              <el-icon><Operation /></el-icon>
              Acciones ({{ selectedPlayers.length }})
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de jugadores -->
    <div class="player-table-container">
      <div class="table-header">
        <div class="table-info">
          <h3 class="table-title">Lista de Jugadores</h3>
          <p class="table-subtitle">{{ pagination.total }} jugadores registrados</p>
        </div>
        <div class="table-actions">
          <el-button-group class="view-toggle gap-2 !flex">
            <el-button :type="viewMode === 'table' ? 'primary' : ''" @click="viewMode = 'table'">
              <el-icon><Grid /></el-icon>
            </el-button>
            <el-button :type="viewMode === 'cards' ? 'primary' : ''" @click="viewMode = 'cards'">
              <el-icon><Menu /></el-icon>
            </el-button>
          </el-button-group>
        </div>
      </div>

      <!-- Vista de tabla -->
      <div v-if="viewMode === 'table'" class="table-view">
        <el-table
          v-loading="loading"
          :data="players"
          @selection-change="handleSelectionChange"
          class="player-data-table"
          header-row-class-name="table-header-row"
          row-class-name="table-row"
        >
          <el-table-column type="selection" width="55" />

          <el-table-column label="Jugador" min-width="250">
            <template #default="{ row }">
              <div class="player-cell w-full">
                <el-avatar
                  :size="40"
                  :src="row.photo_url"
                  :alt="`${row.first_name} ${row.last_name}`"
                  class="player-avatar uppercase ml-auto"
                >
                  {{ row.first_name[0] }}{{ row.last_name[0] }}
                </el-avatar>
                <div class="player-info w-full">
                  <span class="player-name">{{ row.first_name }} {{ row.last_name }}</span>
                  <span class="player-ci">CI: {{ row.ci }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Contacto" min-width="200">
            <template #default="{ row }">
              <div class="contact-info">
                <div class="contact-item">
                  <el-icon class="contact-icon"><Message /></el-icon>
                  <span>{{ row.email }}</span>
                </div>
                <div class="contact-item" v-if="row.phone">
                  <el-icon class="contact-icon"><Phone /></el-icon>
                  <span>{{ row.phone }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="Equipo" min-width="180">
            <template #default="{ row }">
              <div v-if="row.team_name" class="team-info">
                <el-tag class="team-tag">{{ row.team_name }}</el-tag>
                <div class="team-details">{{ row.category }} • {{ row.gender }}</div>
              </div>
              <span v-else class="no-team">Sin equipo</span>
            </template>
          </el-table-column>

          <el-table-column label="Documentos" width="120" align="center">
            <template #default="{ row }">
              <el-tooltip content="Ver documentos" placement="top">
                <el-badge :value="row.document_count" :max="99" class="document-badge m-[12px] cursor-pointer" @click="$router.push('/documents?player='+row.id)">
                  <div class="document-indicator">
                    <el-icon size="20"><Document /></el-icon>
                  </div>
                </el-badge>
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column label="Acciones" width="80" fixed="right">
            <template #default="{ row }">
              <el-dropdown
                @command="(command) => handleAction(command, row)"
                class="action-dropdown"
              >
                <el-button type="text" class="action-btn">
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu class="action-menu">
                    <el-dropdown-item command="view" class="action-item">
                      <el-icon><View /></el-icon>
                      <span>Ver Detalles</span>
                    </el-dropdown-item>
                    <el-dropdown-item command="edit" v-if="canUpdate" class="action-item">
                      <el-icon><Edit /></el-icon>
                      <span>Editar</span>
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided v-if="canDelete" class="action-item delete-action">
                      <el-icon><Delete /></el-icon>
                      <span>Eliminar</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Vista de tarjetas -->
      <div v-else class="cards-view" v-loading="loading">
        <div class="players-grid">
          <div
            v-for="player in players"
            :key="player.id"
            class="player-card"
            @click="$router.push(`/players/${player.id}`)"
          >
            <div class="card-header">
              <el-avatar
                :size="60"
                :src="player.photo_url"
                class="card-avatar"
              >
                {{ player.first_name[0] }}{{ player.last_name[0] }}
              </el-avatar>
              <el-dropdown
                @command="(command) => handleAction(command, player)"
                class="card-menu"
                @click.stop
              >
                <el-button type="text" class="card-menu-btn">
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="view">Ver Detalles</el-dropdown-item>
                    <el-dropdown-item command="edit" v-if="canUpdate">Editar</el-dropdown-item>
                    <el-dropdown-item command="delete" v-if="canDelete" divided>Eliminar</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>

            <div class="card-content">
              <h4 class="card-name">{{ player.first_name }} {{ player.last_name }}</h4>
              <p class="card-ci">CI: {{ player.ci }}</p>

              <div class="card-team" v-if="player.team_name">
                <el-tag size="small" class="team-tag">{{ player.team_name }}</el-tag>
              </div>
              <div class="card-team" v-else>
                <span class="no-team">Sin equipo</span>
              </div>

              <div class="card-stats">
                <div class="stat cursor-pointer">
                  <el-icon><Document /></el-icon>
                  <span>{{ player.document_count }} documentos</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.limit"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchPlayers"
          @current-change="fetchPlayers"
          class="custom-pagination"
        />
      </div>
    </div>

    <!-- Dialog de acciones masivas -->
    <BulkActionsDialog
      v-model="showBulkActions"
      :selected-players="selectedPlayers"
      @action-completed="handleBulkActionCompleted"
    />
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Refresh,
  Operation,
  Grid,
  Menu,
  Message,
  Phone,
  Document,
  MoreFilled,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import BulkActionsDialog from '@/components/Players/BulkActionsDialog.vue'
import api from '@/services/api'

export default {
  name: 'PlayerList',
  components: {
    BulkActionsDialog,
    Plus,
    Refresh,
    Operation,
    Grid,
    Menu,
    Message,
    Phone,
    Document,
    MoreFilled,
    View,
    Edit,
    Delete
  },
  setup () {
    const store = useStore()
    const router = useRouter()

    const loading = ref(false)
    const players = ref([])
    const teams = ref([])
    const selectedPlayers = ref([])
    const showBulkActions = ref(false)
    const viewMode = ref('table')

    const filters = reactive({
      search: '',
      teamId: null
    })

    const pagination = reactive({
      page: 1,
      limit: 20,
      total: 0
    })

    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    let searchTimeout = null

    const fetchPlayers = async () => {
      try {
        loading.value = true
        const params = {
          page: pagination.page,
          limit: pagination.limit
        }

        if (filters.search) params.search = filters.search
        if (filters.teamId) params.team_id = filters.teamId

        const response = await api.get('/players', { params })
        players.value = response.data.players
        pagination.total = response.data.pagination.total
      } catch (error) {
        ElMessage.error('Error cargando jugadores')
      } finally {
        loading.value = false
      }
    }

    const fetchTeams = async () => {
      try {
        const response = await api.get('/teams')
        teams.value = response.data.teams
      } catch (error) {
        console.error('Error cargando equipos:', error)
      }
    }

    const handleSearch = () => {
      clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        pagination.page = 1
        fetchPlayers()
      }, 500)
    }

    const clearFilters = () => {
      filters.search = ''
      filters.teamId = null
      pagination.page = 1
      fetchPlayers()
    }

    const handleSelectionChange = (selection) => {
      selectedPlayers.value = selection
    }

    const handleAction = async (command, player) => {
      switch (command) {
      case 'view':
        router.push(`/players/${player.id}`)
        break
      case 'edit':
        router.push(`/players/${player.id}/edit`)
        break
      case 'delete':
        await handleDelete(player)
        break
      }
    }

    const handleDelete = async (player) => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar al jugador ${player.first_name} ${player.last_name}?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/players/${player.id}`)
        ElMessage.success('Jugador eliminado exitosamente')
        fetchPlayers()
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando jugador')
        }
      }
    }

    const handleBulkActionCompleted = () => {
      showBulkActions.value = false
      selectedPlayers.value = []
      fetchPlayers()
    }

    onMounted(() => {
      fetchPlayers()
      fetchTeams()
    })

    return {
      loading,
      players,
      teams,
      selectedPlayers,
      showBulkActions,
      viewMode,
      filters,
      pagination,
      canCreate,
      canUpdate,
      canDelete,
      fetchPlayers,
      handleSearch,
      clearFilters,
      handleSelectionChange,
      handleAction,
      handleBulkActionCompleted
    }
  }
}
</script>

<style scoped>
.player-management {
  max-width: 1800px;
  margin: 0 auto;
}

.management-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
}

.header-content {
  flex: 1;
}

.header-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.header-subtitle {
  font-size: 1rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.add-player-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.add-player-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(199, 62, 62, 0.3);
}

.filter-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.filter-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 768px) {
  .filter-content {
    grid-template-columns: 1fr auto;
    align-items: center;
  }
}

.search-container {
  width: 100%;
}

.search-input {
  width: 100%;
  max-width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.search-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.team-select {
  min-width: 200px;
}

.filter-actions {
  display: flex;
  gap: 0.75rem;
}

.clear-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.clear-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.bulk-actions-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.bulk-actions-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
}

.bulk-actions-btn:disabled {
  background: var(--warm-gray-200);
  color: var(--warm-gray-400);
}

.player-table-container {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.table-info {
  flex: 1;
}

.table-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.table-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.view-toggle :deep(.el-button) {
  border-radius: 0.5rem;
}

.table-view {
  overflow-x: auto;
}

.player-data-table {
  width: 100%;
}

:deep(.table-header-row th) {
  background: var(--warm-gray-50);
  color: var(--warm-gray-800);
  font-weight: 600;
  border-bottom: 1px solid var(--warm-gray-200);
}

:deep(.table-row) {
  transition: all 0.2s ease;
}

:deep(.table-row:hover) {
  background: var(--wine-50);
}

.player-cell {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.player-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.player-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.player-name {
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.player-ci {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--warm-gray-700);
}

.contact-icon {
  color: var(--warm-gray-500);
  font-size: 0.875rem;
}

.team-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.team-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  align-self: flex-start;
  border-radius: 0.5rem;
  font-size: 0.8rem;
}

.team-details {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
}

.no-team {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
}

.document-badge {
  display: inline-block;
}

.document-badge :deep(.el-badge__content) {
  background: var(--wine-600);
  border: none;
}

.document-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  background: var(--wine-100);
  color: var(--wine-600);
  border-radius: 0.5rem;
}

.action-dropdown {
  display: flex;
  justify-content: center;
}

.action-btn {
  color: var(--warm-gray-500);
  padding: 0.5rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.action-btn:hover {
  color: var(--warm-gray-700);
  background: var(--warm-gray-100);
}

.action-menu {
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 0.75rem;
  padding: 0.5rem 0;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: var(--warm-gray-700);
  transition: all 0.2s ease;
}

.action-item:hover {
  background: var(--warm-gray-50);
  color: var(--warm-gray-900);
}

.delete-action {
  color: #ef4444;
}

.delete-action:hover {
  background: #fef2f2;
  color: #dc2626;
}

.cards-view {
  padding: 1.5rem;
}

.players-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.player-card {
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
  cursor: pointer;
}

.player-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--wine-300);
}

.card-header {
  flex-direction: column-reverse;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
}

.card-menu {
  opacity: 0;
  transition: opacity 0.2s ease;
}

.player-card:hover .card-menu {
  opacity: 1;
}

.card-menu-btn {
  color: var(--warm-gray-500);
  padding: 0.25rem;
}

.card-content {
  text-align: center;
}

.card-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.5rem;
}

.card-ci {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin: 0 0 1rem;
}

.card-team {
  margin-bottom: 1rem;
}

.card-stats {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--warm-gray-600);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 1.5rem;
  border-top: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.custom-pagination :deep(.btn-prev),
.custom-pagination :deep(.btn-next),
.custom-pagination :deep(.number) {
  border-color: var(--warm-gray-300);
  border-radius: 0.5rem;
}

.custom-pagination :deep(.number:hover) {
  color: var(--wine-700);
  border-color: var(--wine-300);
}

.custom-pagination :deep(.number.is-active) {
  background: var(--wine-600);
  border-color: var(--wine-600);
  color: white;
}

@media (max-width: 768px) {
  .management-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .header-content {
    text-align: center;
  }

  .add-player-btn {
    width: 100%;
  }

  .filter-content {
    grid-template-columns: 1fr;
  }

  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .team-select {
    min-width: auto;
  }

  .filter-actions {
    justify-content: space-between;
  }

  .table-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .table-actions {
    justify-content: center;
  }

  .players-grid {
    grid-template-columns: 1fr;
  }
}
</style>
