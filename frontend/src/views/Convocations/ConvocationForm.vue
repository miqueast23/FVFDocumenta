<template>
  <div class="convocation-form-container">
    <!-- Header -->
    <div class="form-header">
      <div class="header-content">
        <div class="header-navigation">
          <el-button @click="$router.back()" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            Volver
          </el-button>
        </div>

        <div class="header-info">
          <h1 class="page-title">{{ isEdit ? 'Editar Convocatoria' : 'Nueva Convocatoria' }}</h1>
          <p class="page-subtitle">
            {{ isEdit ? 'Modifica los detalles de la convocatoria' : 'Crea una nueva convocatoria para los jugadores' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Formulario -->
    <div class="form-content">
      <el-form ref="formRef" :model="form" :rules="rules" v-loading="loading" class="convocation-form" label-width="140px">
        <div class="form-card">
          <div class="card-header">
            <div class="header-info">
              <h3 class="card-title">Información de la Convocatoria</h3>
              <p class="card-subtitle">Completa los detalles del evento</p>
            </div>
            <div class="form-icon"><el-icon><Message /></el-icon></div>
          </div>

          <div class="card-content">
            <div class="form-grid grid-responsive">
              <el-form-item label="Título" prop="title" class="form-item full-width">
                <el-input v-model="form.title" placeholder="Ej: Convocatoria Vinotinto Absoluta" />
              </el-form-item>

              <el-form-item label="Tipo" prop="convocationType">
                <el-select v-model="form.convocationType" placeholder="Seleccione el tipo">
                  <el-option label="Selección Nacional" value="Nacional" />
                  <el-option label="Selección Internacional" value="Internacional" />
                </el-select>
              </el-form-item>

              <el-form-item label="Género" prop="gender">
                <el-select v-model="form.gender" placeholder="Seleccione el género">
                  <el-option label="Masculino" value="Masculino" />
                  <el-option label="Femenino" value="Femenino" />
                </el-select>
              </el-form-item>

              <el-form-item label="Categoría" prop="categoryId">
                <el-select v-model="form.categoryId" placeholder="Seleccione la categoría">
                  <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
                </el-select>
              </el-form-item>

              <el-form-item label="País" prop="country">
                <el-select v-model="form.country" placeholder="Seleccione el país" filterable>
                  <el-option v-for="pais in paises" :key="pais" :label="pais" :value="pais" />
                </el-select>
              </el-form-item>

              <el-form-item label="Ciudad " prop="city">
                <el-input v-model="form.city" placeholder="Ej: Caracas" />
              </el-form-item>

              <el-form-item label="Ubicación (Lugar)" prop="location">
                <el-input v-model="form.location" placeholder="Ej: Estadio Olímpico de la UCV" />
              </el-form-item>
              
              <el-form-item label="Fechas" prop="dateRange" class="form-item">
                <el-date-picker
                  v-model="form.dateRange"
                  type="datetimerange"
                  range-separator="Hasta"
                  start-placeholder="Fecha de inicio"
                  end-placeholder="Fecha de fin"
                  format="DD/MM/YYYY"
                  value-format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>

              <el-form-item label="Hora Convocatoria" prop="convocationTime" class="form-item">
                 <el-time-picker
                    v-model="form.convocationTime"
                    placeholder="Seleccionar hora"
                    format="hh:mm A"
                    value-format="HH:mm"
                  />
              </el-form-item>
              
              <el-form-item label="Descripción" prop="description" class="form-item full-width">
                <el-input type="textarea" v-model="form.description" :rows="4" placeholder="Descripción de la convocatoria" />
              </el-form-item>
            </div>
          </div>
        </div>

         <div class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">Preparación</h3>
              </div>
              <div class="form-icon"><el-icon><Message /></el-icon></div>
            </div>
            <div class="card-content">
              <div class="form-grid grid-responsive">
                <el-form-item label="Motivo Preparación" prop="preparation_for">
                  <el-input v-model="form.preparation_for" placeholder="Ej: CONMEBOL Copa América Femenina 2025" />
                </el-form-item>

                <el-form-item label="Fechas Competición" prop="competition_date_range">
                  <el-date-picker
                    v-model="form.competition_date_range"
                    type="daterange"
                    range-separator="Hasta"
                    start-placeholder="Inicio Competición"
                    end-placeholder="Fin Competición"
                    format="DD/MM/YYYY"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>

                <el-form-item label="Mes del Evento" prop="event_month">
                  <el-select v-model="form.event_month" placeholder="Ej: junio">
                    <el-option v-for="mes in meses" :key="mes" :label="mes" :value="mes" />
                  </el-select>
                </el-form-item>

                <el-form-item label="País Entrenamiento" prop="training_country">
                  <el-select v-model="form.training_country" placeholder="Seleccione el país" filterable>
                    <el-option v-for="pais in paises" :key="pais" :label="pais" :value="pais" />
                  </el-select>
                </el-form-item>

                <el-form-item label="Ciudad Entrenamiento" prop="training_city">
                  <el-input v-model="form.training_city" placeholder="Ej: Quito" />
                </el-form-item>
                
                <el-form-item label="Ubicación Entrenamiento" prop="training_location">
                  <el-input v-model="form.training_location" placeholder="Ej: Mercure Alameda Quito" />
                </el-form-item>

                <el-form-item label="Fecha Entrenamiento" prop="training_date">
                  <el-date-picker
                      v-model="form.training_date"
                      type="date"
                      placeholder="Seleccionar fecha"
                      format="DD/MM/YYYY"
                      value-format="YYYY-MM-DD"
                    />
                </el-form-item>
                
                <el-form-item label="¿Es Fecha FIFA?" prop="is_fifa_date" class="form-item full-width">
                  <el-checkbox v-model="form.is_fifa_date">
                      Esta convocatoria corresponde a una Fecha FIFA oficial.
                    </el-checkbox>
                </el-form-item>

              </div>
            </div>
          </div>

        <!-- Selección de jugadores -->
        <div class="form-card">
          <div class="card-header">
            <div class="header-info">
              <h3 class="card-title">Selección de Jugadores</h3>
              <p class="card-subtitle">{{ selectedPlayers.length }} de {{ filteredPlayers.length }} jugadores seleccionados</p>
            </div>
            <div class="selection-actions">
              <el-button @click="selectAllPlayers" size="small" class="select-all-btn">
                <el-icon><Check /></el-icon>
                Seleccionar Todos
              </el-button>
              <el-button @click="clearSelection" size="small" class="clear-selection-btn">
                <el-icon><Close /></el-icon>
                Limpiar Selección
              </el-button>
            </div>
          </div>

          <div class="card-content">
            <!-- Filtros de jugadores -->
            <div class="player-filters">
              <div class="filters-grid">
                <el-input
                  v-model="playerFilters.search"
                  placeholder="Buscar jugadores por nombre o CI..."
                  prefix-icon="Search"
                  clearable
                  @input="filterPlayers"
                  class="search-input"
                />

                <el-select
                  v-model="playerFilters.teamId"
                  placeholder="Filtrar por equipo"
                  clearable
                  @change="filterPlayers"
                  class="team-select"
                >
                  <el-option
                    v-for="team in teams"
                    :key="team.id"
                    :label="`${team.name} (${team.category})`"
                    :value="team.id"
                  >
                    <div class="option-content">
                      <el-icon class="option-icon"><UserFilled /></el-icon>
                      <span>{{ team.name }}</span>
                      <span class="team-category">{{ team.category }}</span>
                    </div>
                  </el-option>
                </el-select>
              </div>
            </div>

            <!-- Lista de jugadores -->
            <div class="players-container">
              <div v-if="loading" class="loading-players">
                <el-skeleton :rows="5" animated />
              </div>

              <div v-else-if="filteredPlayers.length === 0" class="empty-players">
                <el-icon class="empty-icon"><User /></el-icon>
                <div class="empty-title">No se encontraron jugadores</div>
                <div class="empty-description">Ajusta los filtros para ver más jugadores</div>
              </div>

              <div v-else class="players-grid">
                <div
                  v-for="player in filteredPlayers"
                  :key="player.id"
                  class="player-card"
                  :class="{ 'selected': selectedPlayers.includes(player.id) }"
                  @click="togglePlayerSelection(player.id, !selectedPlayers.includes(player.id))"
                >
                  <div class="player-checkbox">
                    <el-checkbox
                      :model-value="selectedPlayers.includes(player.id)"
                      @change="(checked) => togglePlayerSelection(player.id, checked)"
                      @click.stop
                    />
                  </div>

                  <div class="player-info">
                    <el-avatar :size="48" :src="player.photo_url" class="player-avatar">
                      {{ player.first_name ? player.first_name[0] : '' }}{{ player.last_name ? player.last_name[0] : '' }}
                    </el-avatar>

                    <div class="player-details">
                      <div class="player-name">{{ player.first_name }} {{ player.last_name }}</div>
                      <div class="player-meta">
                        <span v-if="player.team_name" class="player-team">{{ player.team_name }}</span>
                        <span v-if="player.position" class="player-position">{{ player.position }}</span>
                      </div>
                      <div class="player-stats flex flex-col">
                        <span class="document-count !bg-sky-600 !text-white">{{ player.document_count ? `${player.document_count}`.padStart(2, '0') : 0 }} documentos registrados</span>
                        <span v-if="parseInt(player.documents_expiring_soon)" class="document-count !bg-yellow-600 !text-white">{{ player.documents_expiring_soon ? `${player.documents_expiring_soon}`.padStart(2, '0') : 0 }} documento/s por expirar</span>
                        <span v-if="parseInt(player.expired_documents)" class="document-count !bg-red-600 !text-white">{{ player.expired_documents ? `${player.expired_documents}`.padStart(2, '0') : 0 }} documento/s vencidos</span>
                        <span v-if="isEdit && player.status"
                              :class="['player-status', `status-${player.status}`]">
                          {{ getStatusLabel(player.status) }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Opciones de envío -->
        <div class="form-card">
          <div class="card-header">
            <div class="header-info">
              <h3 class="card-title">Opciones de Notificación</h3>
              <p class="card-subtitle">Configura cómo se notificará a los jugadores</p>
            </div>
            <div class="notification-icon">
              <el-icon><Bell /></el-icon>
            </div>
          </div>

          <div class="card-content">
            <div class="notification-options">
              <el-form-item class="notification-item">
                <div class="notification-option">
                  <el-checkbox v-model="form.sendEmail" class="notification-checkbox">
                    <div class="checkbox-content">
                      <div class="checkbox-title">Enviar notificación por correo electrónico</div>
                      <div class="checkbox-description">
                        Los jugadores recibirán un email con los detalles de la convocatoria
                      </div>
                    </div>
                  </el-checkbox>
                </div>
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- Acciones -->
        <div class="form-actions">
          <el-button @click="$router.back()" class="cancel-btn">
            <el-icon><ArrowLeft /></el-icon>
            Cancelar
          </el-button>
          <el-button
            type="primary"
            @click="handleSubmit"
            :loading="submitting"
            :disabled="selectedPlayers.length === 0"
            class="submit-btn"
          >
            <el-icon><Check /></el-icon>
            {{ isEdit ? 'Actualizar' : 'Crear' }} Convocatoria
          </el-button>
        </div>

        </el-form>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Message,
  Trophy,
  Location,
  Check,
  Close,
  User,
  UserFilled,
  Bell
} from '@element-plus/icons-vue'
import api from '@/services/api'

export default {
  name: 'ConvocationForm',
  components: {
    ArrowLeft,
    Message,
    Trophy,
    Location,
    Check,
    Close,
    User,
    UserFilled,
    Bell
  },
  setup () {
    const route = useRoute()
    const router = useRouter()

    const formRef = ref()
    const loading = ref(false)
    const submitting = ref(false)
    const players = ref([])
    const teams = ref([])
    const selectedPlayers = ref([])
    const originalPlayerIds = ref([]) // Para comparar cambios en edición
    const categories = ref([])

    const meses = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre"
    ];

    const paises = [
      "Afganistán",
      "Albania",
      "Alemania",
      "Andorra",
      "Angola",
      "Antigua y Barbuda",
      "Arabia Saudita",
      "Argelia",
      "Argentina",
      "Armenia",
      "Australia",
      "Austria",
      "Azerbaiyán",
      "Bahamas",
      "Bangladés",
      "Barbados",
      "Baréin",
      "Bélgica",
      "Belice",
      "Benín",
      "Bielorrusia",
      "Birmania",
      "Bolivia",
      "Bosnia y Herzegovina",
      "Botsuana",
      "Brasil",
      "Brunéi",
      "Bulgaria",
      "Burkina Faso",
      "Burundi",
      "Bután",
      "Cabo Verde",
      "Camboya",
      "Camerún",
      "Canadá",
      "Catar",
      "Chad",
      "Chile",
      "China",
      "Chipre",
      "Ciudad del Vaticano",
      "Colombia",
      "Comoras",
      "Corea del Norte",
      "Corea del Sur",
      "Costa de Marfil",
      "Costa Rica",
      "Croacia",
      "Cuba",
      "Dinamarca",
      "Dominica",
      "Ecuador",
      "Egipto",
      "El Salvador",
      "Emiratos Árabes Unidos",
      "Eritrea",
      "Eslovaquia",
      "Eslovenia",
      "España",
      "Estados Unidos",
      "Estonia",
      "Etiopía",
      "Filipinas",
      "Finlandia",
      "Fiyi",
      "Francia",
      "Gabón",
      "Gambia",
      "Georgia",
      "Ghana",
      "Granada",
      "Grecia",
      "Guatemala",
      "Guyana",
      "Guinea",
      "Guinea-Bisáu",
      "Guinea Ecuatorial",
      "Haití",
      "Honduras",
      "Hungría",
      "India",
      "Indonesia",
      "Irak",
      "Irán",
      "Irlanda",
      "Islandia",
      "Islas Marshall",
      "Islas Salomón",
      "Israel",
      "Italia",
      "Jamaica",
      "Japón",
      "Jordania",
      "Kazajistán",
      "Kenia",
      "Kirguistán",
      "Kiribati",
      "Kuwait",
      "Laos",
      "Lesoto",
      "Letonia",
      "Líbano",
      "Liberia",
      "Libia",
      "Liechtenstein",
      "Lituania",
      "Luxemburgo",
      "Macedonia del Norte",
      "Madagascar",
      "Malasia",
      "Malaui",
      "Maldivas",
      "Malí",
      "Malta",
      "Marruecos",
      "Mauricio",
      "Mauritania",
      "México",
      "Micronesia",
      "Moldavia",
      "Mónaco",
      "Mongolia",
      "Montenegro",
      "Mozambique",
      "Namibia",
      "Nauru",
      "Nepal",
      "Nicaragua",
      "Níger",
      "Nigeria",
      "Noruega",
      "Nueva Zelanda",
      "Omán",
      "Países Bajos",
      "Pakistán",
      "Palaos",
      "Panamá",
      "Papúa Nueva Guinea",
      "Paraguay",
      "Perú",
      "Polonia",
      "Portugal",
      "Reino Unido",
      "República Centroafricana",
      "República Checa",
      "República del Congo",
      "República Democrática del Congo",
      "República Dominicana",
      "Ruanda",
      "Rumania",
      "Rusia",
      "Samoa",
      "San Cristóbal y Nieves",
      "San Marino",
      "San Vicente y las Granadinas",
      "Santa Lucía",
      "Santo Tomé y Príncipe",
      "Senegal",
      "Serbia",
      "Seychelles",
      "Sierra Leona",
      "Singapur",
      "Siria",
      "Somalia",
      "Sri Lanka",
      "Suazilandia",
      "Sudáfrica",
      "Sudán",
      "Sudán del Sur",
      "Suecia",
      "Suiza",
      "Surinam",
      "Tailandia",
      "Tanzania",
      "Tayikistán",
      "Timor Oriental",
      "Togo",
      "Tonga",
      "Trinidad y Tobago",
      "Túnez",
      "Turkmenistán",
      "Turquía",
      "Tuvalu",
      "Ucrania",
      "Uganda",
      "Uruguay",
      "Uzbekistán",
      "Vanuatu",
      "Venezuela",
      "Vietnam",
      "Yemen",
      "Yibuti",
      "Zambia",
      "Zimbabue"
    ];

    const isEdit = computed(() => !!route.params.id)

    const form = reactive({
      title: '',
      description: '',
      eventDate: null,
      location: '',
      sendEmail: true,
      attachment_path: null,
      convocationType: null,
      gender: null,
      categoryId: null,
      city: '',
      country: null,
      dateRange: [], // [startDate, endDate]
      convocationTime: null,
      event_month: '',
      preparation_for: '',
      is_fifa_date: false,
      training_location: '',
      training_city: '',
      training_country: null,
      training_date: null,
      competition_date_range: [], // [competition_start_date, competition_end_date]
    })

    const playerFilters = reactive({
      search: '',
      teamId: null
    })

    const rules = {
      title: [
        { required: true, message: 'El título es requerido', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('El título no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      dateRange: [{ required: true, message: 'El rango de fechas es requerido', trigger: 'change' }],
      convocationType: [{ required: true, message: 'El tipo es requerido', trigger: 'change' }],
      gender: [{ required: true, message: 'El género es requerido', trigger: 'change' }],
      categoryId: [{ required: true, message: 'La categoría es requerida', trigger: 'change' }],
      country: [{ required: true, message: 'El país es requerido', trigger: 'change' }],
      city: [
        { required: true, message: 'La ciudad es requerida', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('La ciudad no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      location: [
        { required: true, message: 'La ubicación es requerida', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('La ubicación no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      convocationTime: [{ required: true, message: 'La hora es requerida', trigger: 'change' }],
      description: [
        { required: true, message: 'La descripción es requerida', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('La descripción no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      event_month: [{ required: true, message: 'El mes del evento es requerido', trigger: 'change' }],
      preparation_for: [
        { required: true, message: 'El motivo de preparación es requerido', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('El motivo no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      training_location: [
        { required: true, message: 'La ubicación del entrenamiento es requerida', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('La ubicación no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      competition_date_range: [{ required: true, message: 'El rango de fechas de la competición es requerido', trigger: 'change' }],
      training_country: [{ required: true, message: 'El país de entrenamiento es requerido', trigger: 'change' }],
      training_city: [
        { required: true, message: 'La ciudad de entrenamiento es requerida', trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const regex = /^[a-zA-ZáéíóúÁÉÍÓÚ0-9\s]*$/;
            if (!regex.test(value)) {
              callback(new Error('La ciudad no puede contener caracteres especiales.'));
            } else {
              callback();
            }
          },
          trigger: 'blur'
        }
      ],
      training_date: [{ required: true, message: 'La fecha de entrenamiento es requerida', trigger: 'change' }],
    }

    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories'); 
        categories.value = response.data.categories;
      } catch (error) {
        console.error('Error fetching categories:', error);
        ElMessage.error('Error al cargar las categorías.');
      }
    };

    const filteredPlayers = computed(() => {
      let filtered = players.value

      if (playerFilters.search) {
        const search = playerFilters.search.toLowerCase()
        filtered = filtered.filter(player =>
          (player.first_name && player.first_name.toLowerCase().includes(search)) ||
          (player.last_name && player.last_name.toLowerCase().includes(search)) ||
          (player.ci && player.ci.includes(search))
        )
      }

      if (playerFilters.teamId) {
        filtered = filtered.filter(player => player.team_id === playerFilters.teamId)
      }

      return filtered
    })

    const fetchPlayers = async () => {
      try {
        loading.value = true
        const response = await api.get('/players?limit=1000')
        players.value = response.data.players
      } catch (error) {
        console.error('Error fetching players:', error)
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
        console.error('Error fetching teams:', error)
        ElMessage.error('Error cargando equipos')
      }
    }

    const fetchConvocation = async () => {
      if (!isEdit.value) return

      try {
        loading.value = true
        const response = await api.get(`/convocations/${route.params.id}`)
        const convocation = response.data

        form.title = convocation.title
        form.description = convocation.description
        form.location = convocation.location
        form.convocationType = convocation.convocation_type
        form.gender = convocation.gender
        form.categoryId = convocation.category_id
        form.city = convocation.city
        form.country = convocation.country
        form.convocationTime = convocation.convocation_time
        form.dateRange = [convocation.start_date, convocation.end_date]

        form.event_month = convocation.event_month
        form.preparation_for = convocation.preparation_for
        form.is_fifa_date = convocation.is_fifa_date
        form.training_location = convocation.training_location
        form.training_city = convocation.training_city
        form.training_country = convocation.training_country
        form.training_date = convocation.training_date
        form.competition_date_range = [convocation.competition_start_date, convocation.competition_end_date]

        if (convocation.attachment_path) {
          fileList.value = [{
            name: convocation.attachment_path.split('/').pop(),
            url: convocation.attachment_path
          }]
        }

        // Guardar los IDs de jugadores originales para comparar cambios
        const playerIds = convocation.players.map(p => p.player_id)
        selectedPlayers.value = [...playerIds]
        originalPlayerIds.value = [...playerIds]

        // Agregar información de estado a los jugadores
        if (convocation.players && convocation.players.length > 0) {
          // Crear un mapa de estados de jugadores
          const playerStatusMap = {}
          convocation.players.forEach(p => {
            playerStatusMap[p.player_id] = p.status || 'pending'
          })

          // Actualizar el estado de los jugadores en la lista
          players.value = players.value.map(player => {
            if (playerStatusMap[player.id]) {
              return {
                ...player,
                status: playerStatusMap[player.id]
              }
            }
            return player
          })
        }
      } catch (error) {
        console.error('Error fetching convocation:', error)
        ElMessage.error('Error cargando convocatoria')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const filterPlayers = () => {
      // La lógica de filtrado se maneja en el computed filteredPlayers
    }

    const togglePlayerSelection = (playerId, checked) => {
      if (checked) {
        if (!selectedPlayers.value.includes(playerId)) {
          selectedPlayers.value.push(playerId)
        }
      } else {
        const index = selectedPlayers.value.indexOf(playerId)
        if (index > -1) {
          selectedPlayers.value.splice(index, 1)
        }
      }
    }

    const selectAllPlayers = () => {
      selectedPlayers.value = [...filteredPlayers.value.map(p => p.id)]
    }

    const clearSelection = () => {
      selectedPlayers.value = []
    }

    const getStatusLabel = (status) => {
      const statusMap = {
        pending: 'Pendiente',
        confirmed: 'Confirmado',
        declined: 'Rechazado'
      }
      return statusMap[status] || 'Pendiente'
    }

    const fileList = ref([])
    const formData = new FormData()

    const handleFileChange = (file) => {
      fileList.value = [file]
      formData.append('attachment', file.raw)
    }

    const handleFileRemove = () => {
      fileList.value = []
      formData.delete('attachment')
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        if (selectedPlayers.value.length === 0) {
          ElMessage.warning('Debes seleccionar al menos un jugador')
          return
        }

        if (isEdit.value) {
          const removedPlayers = originalPlayerIds.value.filter(id => !selectedPlayers.value.includes(id))

          if (removedPlayers.length > 0) {
            try {
              await ElMessageBox.confirm(
                `Estás eliminando ${removedPlayers.length} jugadores de la convocatoria. ¿Deseas continuar?`,
                'Confirmación',
                {
                  confirmButtonText: 'Sí, continuar',
                  cancelButtonText: 'Cancelar',
                  type: 'warning'
                }
              )
            } catch (e) {
              return
            }
          }
        }

        const fullSelectedPlayers = players.value.filter(p => selectedPlayers.value.includes(p.id))
        const playersWithDocIssues = fullSelectedPlayers.filter(p => parseInt(p.documents_expiring_soon) > 0 || parseInt(p.expired_documents) > 0).length

        if (playersWithDocIssues > 0) {
          try {
            await ElMessageBox.confirm(
              `Hay ${playersWithDocIssues} jugadores con documentos vencidos o que vencerán pronto. ¿Deseas continuar?`,
              'Confirmación',
              {
                confirmButtonText: 'Sí, continuar',
                cancelButtonText: 'Cancelar',
                type: 'warning'
              }
            )
          } catch (e) {
            return
          }
        }

        submitting.value = true

        const data = {
          title: form.title.trim(),
          description: form.description.trim(),
          eventDate: form.eventDate,
          location: form.location.trim(),
          playerIds: selectedPlayers.value,
          sendEmail: form.sendEmail,
          convocationType: form.convocationType,
          gender: form.gender,
          categoryId: form.categoryId,
          city: form.city.trim(),
          country: form.country,
          startDate: form.dateRange[0],
          endDate: form.dateRange[1],
          convocationTime: form.convocationTime,

          event_month: form.event_month,
          preparation_for: form.preparation_for,
          is_fifa_date: form.is_fifa_date,
          training_location: form.training_location,
          training_city: form.training_city,
          training_country: form.training_country,
          training_date: form.training_date,
          competition_start_date: form.competition_date_range ? form.competition_date_range[0] : null,
          competition_end_date: form.competition_date_range ? form.competition_date_range[1] : null,
        }

        if (isEdit.value) {
          await api.put(`/convocations/${route.params.id}`, data)
          ElMessage.success('Convocatoria actualizada exitosamente')
        } else {
          await api.post('/convocations', data)
          ElMessage.success('Convocatoria creada exitosamente.')
        }

        router.push('/convocations')
      } catch (error) {
        console.error('Error submitting form:', error)
        ElMessage.error(isEdit.value ? 'Error actualizando convocatoria' : 'Error creando convocatoria')
      } finally {
        submitting.value = false
      }
    }

    // Inicializar datos
    onMounted(async () => {
      loading.value = true;
      await Promise.all([fetchTeams(), fetchPlayers(), fetchCategories()]);
      if (isEdit.value) {
        await fetchConvocation();
      }
      loading.value = false;
    })

    // Observar cambios en la ruta para recargar datos si cambia el ID
    watch(() => route.params.id, async (newId, oldId) => {
      if (newId && newId !== oldId) {
        await fetchConvocation()
      }
    })

    return {
      formRef,
      loading,
      submitting,
      players,
      teams,
      categories,
      selectedPlayers,
      isEdit,
      form,
      playerFilters,
      rules,
      filteredPlayers,
      filterPlayers,
      togglePlayerSelection,
      selectAllPlayers,
      clearSelection,
      getStatusLabel,
      handleSubmit,
      fileList,
      handleFileChange,
      handleFileRemove,
      handleSubmit,
      paises,
      meses
    }
  }
}
</script>

<style scoped>

.el-select {
  width: 100%;
}
.el-date-picker {
  width: 100% !important;
}
.convocation-form-container {
  max-width: 1400px;
  margin: 0 auto;
}

.form-header {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.header-navigation {
  display: flex;
  align-items: center;
}

.back-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.header-info {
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

.form-content {
  display: flex;
  justify-content: center;
}

.convocation-form {
  width: 100%;
  max-width: 1200px;
}

.form-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-bottom: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: linear-gradient(135deg, var(--wine-50), var(--warm-gray-50));
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
  text-align: left;
}

.card-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.form-icon, .notification-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.selection-actions {
  display: flex;
  gap: 0.75rem;
}

.select-all-btn {
  background: linear-gradient(135deg, #10b981, #059669);
  border: none;
  color: white;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.select-all-btn:hover {
  background: linear-gradient(135deg, #059669, #047857);
  transform: translateY(-1px);
}

.clear-selection-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.clear-selection-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.card-content {
  padding: 2rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
  align-items: start;
}

.form-item {
  margin-bottom: 0;
}

.form-item.full-width {
  grid-column: 1 / -1;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--warm-gray-700);
  line-height: 1.5;
}

.form-input :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
  padding: 0.75rem 1rem;
}

.form-input :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.form-input :deep(.el-input__prefix) {
  color: var(--wine-600);
}

.form-datetime {
  width: 100%;
}

.form-datetime :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.form-datetime :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.form-datetime :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
  padding: 1rem;
  font-family: inherit;
  resize: vertical;
}

.form-textarea :deep(.el-textarea__inner):hover {
  border-color: var(--wine-400);
}

.form-textarea :deep(.el-textarea__inner):focus {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.player-filters {
  margin-bottom: 2rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.search-input :deep(.el-input__wrapper),
.team-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid var(--warm-gray-300);
  transition: all 0.2s ease;
}

.search-input :deep(.el-input__wrapper):hover,
.team-select :deep(.el-input__wrapper):hover {
  border-color: var(--wine-400);
}

.search-input :deep(.el-input__wrapper.is-focus),
.team-select :deep(.el-input__wrapper.is-focus) {
  border-color: var(--wine-500);
  box-shadow: 0 0 0 3px rgba(199, 62, 62, 0.1);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-icon {
  color: var(--wine-600);
  font-size: 1rem;
}

.team-category {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-left: auto;
}

.players-container {
  max-height: 500px;
  overflow-y: auto;
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  background: var(--warm-gray-50);
}

.loading-players {
  padding: 2rem;
}

.empty-players {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  color: var(--warm-gray-300);
  margin-bottom: 1rem;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
}

.players-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
  padding: 1rem;
}

.player-card {
  background: white;
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.player-card:hover {
  border-color: var(--wine-300);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.player-card.selected {
  border-color: var(--wine-500);
  background: var(--wine-50);
  box-shadow: 0 0 0 2px rgba(199, 62, 62, 0.1);
}

.player-checkbox {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-right: 2rem;
}

.player-avatar {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.player-details {
  flex: 1;
  min-width: 0;
}

.player-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin-bottom: 0.5rem;
  line-height: 1.2;
}

.player-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.player-team {
  font-size: 0.875rem;
  color: var(--wine-600);
  font-weight: 500;
}

.player-position {
  font-size: 0.8rem;
  color: var(--warm-gray-600);
}

.player-stats {
  display: flex;
  align-items: start;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.document-count {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  background: var(--warm-gray-100);
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
}

.player-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-weight: 500;
}

.status-pending {
  background-color: #f3f4f6;
  color: #6b7280;
}

.status-confirmed {
  background-color: #d1fae5;
  color: #065f46;
}

.status-declined {
  background-color: #fee2e2;
  color: #b91c1c;
}

.notification-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.notification-item {
  margin-bottom: 0;
}

.notification-option {
  padding: 1.5rem;
  border: 1px solid var(--warm-gray-200);
  border-radius: 0.75rem;
  background: var(--warm-gray-50);
  transition: all 0.2s ease;
}

.notification-option:hover {
  border-color: var(--wine-300);
  background: var(--wine-50);
}

.notification-checkbox :deep(.el-checkbox__label) {
  width: 100%;
}

.checkbox-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.checkbox-title {
  font-size: 1rem;
  font-weight: 500;
  color: var(--warm-gray-900);
}

.checkbox-description {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  line-height: 1.4;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 2rem 0;
  border-top: 1px solid var(--warm-gray-200);
  margin-top: 2rem;
}

.cancel-btn {
  background: white;
  border: 1px solid var(--warm-gray-300);
  color: var(--warm-gray-700);
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: var(--warm-gray-100);
  border-color: var(--warm-gray-400);
}

.submit-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.submit-btn:disabled {
  background: var(--warm-gray-300);
  color: var(--warm-gray-500);
  transform: none;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .filters-grid {
    grid-template-columns: 1fr;
  }

  .players-grid {
    grid-template-columns: 1fr;
  }

  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .selection-actions {
    justify-content: center;
  }

  .card-content {
    padding: 1.5rem;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .grid-responsive > div {
    display: flex;
    flex-direction: column;
    justify-content: center;
    text-align: center;
  }

  .notification-checkbox {
    white-space: normal;
  }

  .el-form-item__content {
    margin-left: 0px!important;
  }

  .player-stats {
    margin: auto;
    width: fit-content;
  }

  .notification-option {
    margin-left: -120px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }

  .card-header {
    padding: 1.5rem;
  }

  .card-content {
    padding: 1rem;
  }

  .player-info {
    flex-direction: column;
    text-align: center;
    padding-right: 0;
  }

  .player-checkbox {
    position: static;
    margin-bottom: 1rem;
  }
}
</style>

<style>
@media (max-width: 768px) {
  .grid-responsive > div > label {
    width: 100%!important;
    display: flex!important;
    justify-content: center!important;
  }
}

.upload-demo {
  width: 100%;
}

.upload-demo :deep(.el-upload) {
  width: 100%;
}

.upload-demo :deep(.el-upload-list__item) {
  transition: all 0.3s ease;
}

.upload-demo :deep(.el-upload-list__item:hover) {
  background-color: var(--warm-gray-50);
}

.el-upload__tip {
  font-size: 0.75rem;
  color: var(--warm-gray-500);
  margin-top: 0.5rem;
}
</style>
