<template>
  <div class="player-form-container">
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
          <h1 class="page-title">{{ isEdit ? 'Editar Jugador' : 'Agregar Jugador' }}</h1>
          <p class="page-subtitle">
            {{ isEdit ? 'Modifica la información del jugador' : 'Completa la información del nuevo jugador' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Formulario -->
    <div class="form-content">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="160px"
        v-loading="loading"
        class="player-form"
      >
        <div class="form-sections">
          <!-- Sección 1: Información básica -->
          <div class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">Información Básica</h3>
                <p class="card-subtitle">Datos personales del jugador</p>
              </div>
              <div class="form-icon">
                <el-icon><User /></el-icon>
              </div>
            </div>

            <div class="card-content">
              <div class="form-grid">
                <el-form-item label="Cédula" prop="ci" class="form-item">
                  <el-input
                    v-model="form.ci"
                    placeholder="Cédula de identidad"
                    class="form-input"
                    type="number"
                    @wheel.prevent
                  >
                    <template #prefix>
                      <el-icon><Postcard /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Pasaporte" prop="passportNumber" class="form-item">
                  <el-input
                    v-model="form.passportNumber"
                    placeholder="Número de pasaporte"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Postcard /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Nombres" prop="firstName" class="form-item">
                  <el-input
                    v-model="form.firstName"
                    placeholder="Nombres del jugador"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Apellidos" prop="lastName" class="form-item">
                  <el-input
                    v-model="form.lastName"
                    placeholder="Apellidos del jugador"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Email" prop="email" class="form-item">
                  <el-input
                    v-model="form.email"
                    type="email"
                    placeholder="Correo electrónico"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Message /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Teléfono" prop="phone" class="form-item">
                  <el-input
                    v-model="form.phone"
                    placeholder="Número de teléfono"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Phone /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </div>
            </div>
          </div>

          <!-- Sección 2: Información deportiva -->
          <div class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">Información Deportiva</h3>
                <p class="card-subtitle">Datos relacionados con el deporte</p>
              </div>
              <div class="form-icon">
                <el-icon><Trophy /></el-icon>
              </div>
            </div>

            <div class="card-content">
              <div class="form-grid">
                <el-form-item label="Fecha de Nacimiento" prop="birthDate" class="form-item">
                  <el-date-picker
                    v-model="form.birthDate"
                    type="date"
                    placeholder="Seleccionar fecha"
                    class="form-datepicker"
                    format="DD/MM/YYYY"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>

                <el-form-item label="Edad" class="form-item">
                  <el-input
                    :value="playerAge ? `${playerAge} años` : 'No calculada'"
                    readonly
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Calendar /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Equipo" prop="teamId" class="form-item">
                  <el-select
                    v-model="form.teamId"
                    placeholder="Seleccionar equipo"
                    class="form-select"
                    clearable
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
                </el-form-item>

                <el-form-item label="Posición" prop="position" class="form-item">
                  <el-input
                    v-model="form.position"
                    placeholder="Posición en el campo"
                    class="form-input"
                  >
                    <template #prefix>
                      <el-icon><Location /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>

                <el-form-item label="Número de Camiseta" prop="jerseyNumber" class="form-item">
                  <el-input-number
                    v-model="form.jerseyNumber"
                    :min="1"
                    :max="99"
                    controls-position="right"
                    class="form-number-input"
                    placeholder="Número"
                  />
                </el-form-item>
              </div>
            </div>
          </div>

          <!-- Sección 3: Representantes (condicional) -->
          <div v-if="showRepresentatives" class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">
                  {{ isMinor ? 'Representante Legal (Obligatorio)' : 'Representantes (Opcional)' }}
                </h3>
                <p class="card-subtitle">
                  {{ isMinor
                    ? 'El jugador es menor de edad y requiere un representante legal'
                    : `${form.representatives.length} de 2 representantes agregados`
                  }}
                </p>
              </div>
              <div class="form-icon">
                <el-icon><UserFilled /></el-icon>
              </div>
            </div>

            <div class="card-content">
              <div class="representatives-container">
                <!-- Representantes existentes -->
                <div
                  v-for="(representative, index) in form.representatives"
                  :key="index"
                  class="representative-item"
                  :class="{ 'required': isMinor }"
                >
                  <div class="representative-header">
                    <div class="representative-info">
                      <div class="representative-icon" :class="{ 'required': isMinor }">
                        <el-icon><UserFilled /></el-icon>
                      </div>
                      <div class="representative-details">
                        <span class="representative-title">
                          Representante {{ index + 1 }}
                          <span v-if="isMinor && index === 0" class="required-badge">Obligatorio</span>
                          <span v-else class="optional-badge">Opcional</span>
                        </span>
                      </div>
                    </div>

                    <el-button
                      v-if="!isMinor || index > 0"
                      type="danger"
                      plain
                      size="small"
                      @click="removeRepresentative(index)"
                      class="remove-btn"
                    >
                      <el-icon><Delete /></el-icon>
                      Eliminar
                    </el-button>
                  </div>

                  <div class="representative-form">
                    <div class="form-grid">
                      <el-form-item
                        :label="'Cédula'"
                        :prop="'representatives.' + index + '.ci'"
                        :rules="getRepresentativeRules(index).ci"
                        class="form-item"
                      >
                        <el-input
                          v-model="representative.ci"
                          placeholder="Cédula del representante"
                          class="form-input"
                          type="number"
                          @wheel.prevent
                        >
                          <template #prefix>
                            <el-icon><Postcard /></el-icon>
                          </template>
                        </el-input>
                      </el-form-item>

                      <el-form-item
                        :label="'Nombres'"
                        :prop="'representatives.' + index + '.firstName'"
                        :rules="getRepresentativeRules(index).firstName"
                        class="form-item"
                      >
                        <el-input
                          v-model="representative.firstName"
                          placeholder="Nombres del representante"
                          class="form-input"
                        >
                          <template #prefix>
                            <el-icon><User /></el-icon>
                          </template>
                        </el-input>
                      </el-form-item>

                      <el-form-item
                        :label="'Apellidos'"
                        :prop="'representatives.' + index + '.lastName'"
                        :rules="getRepresentativeRules(index).lastName"
                        class="form-item"
                      >
                        <el-input
                          v-model="representative.lastName"
                          placeholder="Apellidos del representante"
                          class="form-input"
                        >
                          <template #prefix>
                            <el-icon><User /></el-icon>
                          </template>
                        </el-input>
                      </el-form-item>

                      <el-form-item
                        :label="'Email'"
                        :prop="'representatives.' + index + '.email'"
                        :rules="getRepresentativeRules(index).email"
                        class="form-item"
                      >
                        <el-input
                          v-model="representative.email"
                          type="email"
                          placeholder="Correo electrónico"
                          class="form-input"
                        >
                          <template #prefix>
                            <el-icon><Message /></el-icon>
                          </template>
                        </el-input>
                      </el-form-item>

                      <el-form-item
                        :label="'Teléfono'"
                        :prop="'representatives.' + index + '.phone'"
                        :rules="getRepresentativeRules(index).phone"
                        class="form-item"
                      >
                        <el-input
                          v-model="representative.phone"
                          placeholder="Número de teléfono"
                          class="form-input"
                        >
                          <template #prefix>
                            <el-icon><Phone /></el-icon>
                          </template>
                        </el-input>
                      </el-form-item>

                      <el-form-item
                        :label="'Documento de Identidad'"
                        :prop="'representatives.' + index + '.documentPath'"
                        :rules="getRepresentativeRules(index).documentPath"
                        class="form-item document-upload-item"
                      >
                        <el-upload
                          class="document-upload"
                          :action="uploadDocumentUrl"
                          :headers="uploadHeaders"
                          :on-success="(response, file) => handleRepresentativeDocumentSuccess(response, file, index)"
                          :on-error="handleDocumentUploadError"
                          :before-upload="(file) => beforeRepresentativeDocumentUpload(file, index)"
                          :file-list="representative.documentFile ? [representative.documentFile] : []"
                          :limit="1"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          :auto-upload="true"
                        >
                          <el-button type="primary" class="upload-btn">
                            <el-icon><Upload /></el-icon>
                            {{ representative.documentFile ? 'Cambiar documento' : 'Subir documento' }}
                          </el-button>
                          <template #tip>
                            <div class="upload-tip">
                              Formatos: PDF, JPG, PNG, DOC. Tamaño máximo: 10MB
                            </div>
                          </template>
                        </el-upload>
                      </el-form-item>
                    </div>
                  </div>
                </div>

                <!-- Botón para agregar representante opcional -->
                <div v-if="canAddMoreRepresentatives" class="add-representative-section">
                  <el-button
                    type="primary"
                    plain
                    @click="addRepresentative"
                    class="add-representative-btn"
                  >
                    <el-icon><Plus /></el-icon>
                    Agregar representante opcional
                  </el-button>
                  <p class="add-representative-help">
                    Puedes agregar hasta 2 representantes en total
                  </p>
                </div>

                <div v-else-if="!isMinor && form.representatives.length === 0" class="add-representative-section">
                  <el-button
                    type="primary"
                    plain
                    @click="addRepresentative"
                    class="add-representative-btn"
                  >
                    <el-icon><Plus /></el-icon>
                    Agregar representante
                  </el-button>
                  <p class="add-representative-help">
                    Los representantes son opcionales para jugadores mayores de edad
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Sección 4: Foto del jugador -->
          <div class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">Foto del Jugador</h3>
                <p class="card-subtitle">Imagen de perfil del jugador</p>
              </div>
              <div class="form-icon">
                <el-icon><Camera /></el-icon>
              </div>
            </div>

            <div class="card-content">
              <div class="photo-upload-container">
                <PhotoUpload
                  v-model="form.photoUrl"
                  :current-photo="form.photoUrl"
                  class="photo-uploader"
                />
                <div class="photo-help">
                  <p class="photo-help-text">Sube una foto del jugador (opcional)</p>
                  <p class="photo-help-subtext">Formatos: JPG, PNG. Tamaño máximo: 2MB</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Sección 5: Documentos del jugador -->
          <div class="form-card">
            <div class="card-header">
              <div class="header-info">
                <h3 class="card-title">Documentos del Jugador</h3>
                <p class="card-subtitle">{{ documentsCount }} documentos registrados</p>
              </div>
              <div class="form-icon">
                <el-icon><Document /></el-icon>
              </div>
            </div>

            <div class="card-content">
              <div class="documents-container">
                <!-- Documentos requeridos -->
                <div v-if="requiredDocuments.length > 0" class="documents-section">
                  <h4 class="documents-section-title">Documentos Requeridos</h4>
                  <div
                    v-for="(doc, index) in requiredDocuments"
                    :key="'req-'+index"
                    class="document-item required"
                  >
                    <div class="document-header">
                      <div class="document-info">
                        <div class="document-icon required">
                          <el-icon><Document /></el-icon>
                        </div>
                        <div class="document-details">
                          <span class="document-title">{{ doc.documentTypeName }}</span>
                          <span class="document-required-badge">Requerido</span>
                        </div>
                      </div>
                    </div>

                    <div class="document-form">
                      <el-form-item
                        :prop="'documents.' + doc.index + '.filePath'"
                        :rules="[{ required: true, message: 'Documento requerido', trigger: 'blur' }]"
                        class="document-upload-item"
                      >
                        <el-upload
                          class="document-upload"
                          :action="uploadDocumentUrl"
                          :headers="uploadHeaders"
                          :on-success="(response, file) => handleDocumentUploadSuccess(response, file, doc.index)"
                          :on-error="handleDocumentUploadError"
                          :before-upload="(file) => beforeDocumentUpload(file, doc.index)"
                          :file-list="doc.file ? [doc.file] : []"
                          :limit="1"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          :auto-upload="true"
                        >
                          <el-button type="primary" class="upload-btn">
                            <el-icon><Upload /></el-icon>
                            {{ doc.file ? 'Cambiar documento' : 'Subir documento' }}
                          </el-button>
                          <template #tip>
                            <div class="upload-tip">
                              Formatos: PDF, JPG, PNG, DOC. Tamaño máximo: 10MB
                            </div>
                          </template>
                        </el-upload>
                      </el-form-item>

                      <el-form-item label="Fecha de vencimiento" class="document-expiration">
                        <el-date-picker
                          v-model="doc.expirationDate.value"
                          type="date"
                          placeholder="Opcional"
                          class="form-datepicker"
                          format="DD/MM/YYYY"
                          value-format="YYYY-MM-DD"
                        />
                      </el-form-item>
                    </div>
                  </div>
                </div>

                <!-- Documentos opcionales -->
                <div v-if="optionalDocuments.length > 0" class="documents-section">
                  <h4 class="documents-section-title">Documentos Opcionales</h4>
                  <div
                    v-for="(doc, index) in optionalDocuments"
                    :key="'opt-'+index"
                    class="document-item optional"
                  >
                    <div class="document-header">
                      <div class="document-info">
                        <div class="document-icon optional">
                          <el-icon><Document /></el-icon>
                        </div>
                        <div class="document-details">
                          <el-select
                            v-model="doc.documentTypeId.value"
                            placeholder="Seleccionar tipo de documento"
                            class="document-type-select"
                            @change="updateDocumentTypeName(doc)"
                          >
                            <el-option
                              v-for="type in getAvailableDocumentTypes(doc.documentTypeId.value)"
                              :key="type.id"
                              :label="type.name"
                              :value="type.id"
                            >
                              <div class="option-content">
                                <el-icon class="option-icon"><Document /></el-icon>
                                <span>{{ type.name }}</span>
                              </div>
                            </el-option>
                          </el-select>
                        </div>
                      </div>

                      <el-button
                        type="danger"
                        plain
                        size="small"
                        @click="removeOptionalDocument(index)"
                        class="remove-btn"
                      >
                        <el-icon><Delete /></el-icon>
                        Eliminar
                      </el-button>
                    </div>

                    <div class="document-form">
                      <el-form-item
                        :prop="'documents.' + (requiredDocuments.length + index) + '.filePath'"
                        :rules="doc.documentTypeId ? [{ required: true, message: 'Documento requerido', trigger: 'blur' }] : []"
                        class="document-upload-item"
                      >
                        <el-upload
                          class="document-upload"
                          :action="uploadDocumentUrl"
                          :headers="uploadHeaders"
                          :on-success="(response, file) => handleDocumentUploadSuccess(response, file, requiredDocuments.length + index)"
                          :on-error="handleDocumentUploadError"
                          :before-upload="(file) => beforeDocumentUpload(file, requiredDocuments.length + index)"
                          :file-list="doc.file ? [doc.file] : []"
                          :limit="1"
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          :auto-upload="true"
                          :disabled="!doc.documentTypeId"
                        >
                          <el-button
                            type="primary"
                            class="upload-btn"
                            :disabled="!doc.documentTypeId"
                          >
                            <el-icon><Upload /></el-icon>
                            {{ doc.file ? 'Cambiar documento' : 'Subir documento' }}
                          </el-button>
                          <template #tip>
                            <div class="upload-tip">
                              {{ doc.documentTypeId ? 'Formatos: PDF, JPG, PNG, DOC. Tamaño máximo: 10MB' : 'Selecciona un tipo de documento primero' }}
                            </div>
                          </template>
                        </el-upload>
                      </el-form-item>

                      <el-form-item label="Fecha de vencimiento" class="document-expiration">
                        <el-date-picker
                          v-model="doc.expirationDate.value"
                          type="date"
                          placeholder="Opcional"
                          class="form-datepicker"
                          format="DD/MM/YYYY"
                          value-format="YYYY-MM-DD"
                        />
                      </el-form-item>
                    </div>
                  </div>
                </div>

                <!-- Botón para agregar documento opcional -->
                <div class="add-document-section">
                  <el-button
                    type="primary"
                    plain
                    @click="addOptionalDocument"
                    :disabled="!canAddMoreDocuments"
                    class="add-document-btn"
                  >
                    <el-icon><Plus /></el-icon>
                    Agregar documento opcional
                  </el-button>
                  <p v-if="!canAddMoreDocuments" class="add-document-help">
                    Todos los tipos de documentos han sido agregados
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones del formulario -->
        <div class="form-actions">
          <el-button
            @click="$router.back()"
            class="cancel-btn"
          >
            <el-icon><Close /></el-icon>
            Cancelar
          </el-button>
          <el-button
            type="primary"
            @click="handleSubmit"
            :loading="submitting"
            class="submit-btn"
          >
            <el-icon><Check /></el-icon>
            {{ isEdit ? 'Actualizar' : 'Crear' }} Jugador
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  User,
  Trophy,
  Camera,
  Close,
  Check,
  Document,
  Upload,
  Delete,
  Plus,
  Postcard,
  Message,
  Phone,
  UserFilled,
  Location,
  Calendar
} from '@element-plus/icons-vue'
import PhotoUpload from '@/components/Common/PhotoUpload.vue'
import api from '@/services/api'

export default {
  name: 'PlayerForm',
  components: {
    PhotoUpload,
    ArrowLeft,
    User,
    Trophy,
    Camera,
    Close,
    Check,
    Document,
    Upload,
    Delete,
    Plus,
    Postcard,
    Message,
    Phone,
    UserFilled,
    Location,
    Calendar
  },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const store = useStore()

    const formRef = ref()
    const loading = ref(false)
    const submitting = ref(false)
    const teams = ref([])
    const documentTypes = ref([])

    const isEdit = computed(() => !!route.params.id)

    const form = reactive({
      ci: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      passportNumber: '',
      birthDate: null,
      teamId: null,
      position: '',
      jerseyNumber: null,
      photoUrl: '',
      documents: [],
      representatives: []
    })

    // Calcular edad del jugador
    const playerAge = computed(() => {
      if (!form.birthDate) return null

      const today = new Date()
      const birthDate = new Date(form.birthDate)
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }

      return age
    })

    // Determinar si es menor de edad
    const isMinor = computed(() => {
      return playerAge.value !== null && playerAge.value < 18
    })

    // Mostrar sección de representantes
    const showRepresentatives = computed(() => {
      return playerAge.value !== null && (isMinor.value)
    })

    // Verificar si se pueden agregar más representantes
    const canAddMoreRepresentatives = computed(() => {
      return form.representatives.length < 2
    })

    // Watch para agregar representante obligatorio cuando es menor de edad
    watch(isMinor, (newValue) => {
      if (newValue && form.representatives.length === 0) {
        addRepresentative()
      }
    })

    const rules = {
      ci: [
        { required: true, message: 'La CI es requerida', trigger: 'blur' },
        { min: 6, max: 9, message: 'La CI debe tener entre 6 y 9 caracteres', trigger: 'blur' }
      ],
      firstName: [
        { required: true, message: 'Los nombres son requeridos', trigger: 'blur' },
        { min: 2, max: 50, message: 'Los nombres deben tener entre 2 y 50 caracteres', trigger: 'blur' }
      ],
      lastName: [
        { required: true, message: 'Los apellidos son requeridos', trigger: 'blur' },
        { min: 2, max: 50, message: 'Los apellidos deben tener entre 2 y 50 caracteres', trigger: 'blur' }
      ],
      email: [
        { required: true, message: 'El email es requerido', trigger: 'blur' },
        { type: 'email', message: 'Formato de email inválido', trigger: 'blur' }
      ],
      phone: [
        { min: 1, max: 11, message: 'El teléfono debe tener 11 dígitos', trigger: 'blur' }
      ],
      birthDate: [
        { required: true, message: 'La fecha de nacimiento es requerida', trigger: 'change' }
      ]
    }

    // Reglas para representantes
    const getRepresentativeRules = (index) => {
      const isRequired = isMinor.value

      return {
        ci: isRequired
          ? [
            { required: true, message: 'La CI del representante es requerida', trigger: 'blur' },
            { min: 6, max: 9, message: 'La CI debe tener entre 6 y 9 caracteres', trigger: 'blur' }
          ]
          : [],
        firstName: isRequired
          ? [
            { required: true, message: 'Los nombres del representante son requeridos', trigger: 'blur' },
            { min: 2, max: 50, message: 'Los nombres deben tener entre 2 y 50 caracteres', trigger: 'blur' }
          ]
          : [],
        lastName: isRequired
          ? [
            { required: true, message: 'Los apellidos del representante son requeridos', trigger: 'blur' },
            { min: 2, max: 50, message: 'Los apellidos deben tener entre 2 y 50 caracteres', trigger: 'blur' }
          ]
          : [],
        email: isRequired
          ? [
            { required: true, message: 'El email del representante es requerido', trigger: 'blur' },
            { type: 'email', message: 'Formato de email inválido', trigger: 'blur' }
          ]
          : [],
        phone: isRequired
          ? [
            { required: true, message: 'El teléfono del representante es requerido', trigger: 'blur' },
            { min: 1, max: 11, message: 'El teléfono debe tener 11 dígitos', trigger: 'blur' }
          ]
          : [],
        documentPath: isRequired
          ? [
            { required: true, message: 'El documento de identidad del representante es requerido', trigger: 'blur' }
          ]
          : []
      }
    }

    const uploadDocumentUrl = computed(() => `${import.meta.env.VITE_API_URL}/documents/upload`)
    const uploadHeaders = computed(() => ({
      Authorization: `Bearer ${store.getters['auth/token']}`
    }))

    const requiredDocuments = computed(() => {
      return form.documents
        .map((doc, index) => ({
          ...doc,
          index,
          expirationDate: computed({
            get: () => form.documents[index]?.expirationDate,
            set: (val) => form.documents[index].expirationDate = val
          })
        }))
        .filter(doc => doc.isRequired)
    })

    const optionalDocuments = computed(() => {
      return form.documents
        .map((doc, index) => ({
          ...doc,
          index,
          expirationDate: computed({
            get: () => form.documents[index]?.expirationDate,
            set: (val) => form.documents[index].expirationDate = val
          }),
          documentTypeId: computed({
            get: () => form.documents[index]?.documentTypeId,
            set: (val) => form.documents[index].documentTypeId = val
          })
        }))
        .filter(doc => !doc.isRequired)
    })

    const documentsCount = computed(() => {
      return form.documents.filter(doc => doc.filePath).length
    })

    const canAddMoreDocuments = computed(() => {
      const usedTypes = form.documents.map(doc => doc.documentTypeId).filter(Boolean)
      const availableTypes = documentTypes.value.filter(type => !usedTypes.includes(type.id))
      return availableTypes.length > 0
    })

    const getAvailableDocumentTypes = (currentTypeId) => {
      const usedTypes = form.documents
        .map(doc => doc.documentTypeId)
        .filter(id => id && id !== currentTypeId)

      return documentTypes.value.filter(type =>
        !usedTypes.includes(type.id) && !type.is_required
      )
    }

    // Funciones para representantes
    const addRepresentative = () => {
      if (!canAddMoreRepresentatives.value) return

      form.representatives.push({
        ci: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        documentPath: '',
        documentFile: null
      })
    }

    const removeRepresentative = (index) => {
      // No permitir eliminar el primer representante si es menor de edad
      if (isMinor.value && index === 0) {
        ElMessage.warning('No se puede eliminar el representante legal obligatorio')
        return
      }

      form.representatives.splice(index, 1)
    }

    const beforeRepresentativeDocumentUpload = (file, index) => {
      const isLt10M = file.size / 1024 / 1024 < 10
      if (!isLt10M) {
        ElMessage.error('El documento debe ser menor a 10MB')
        return false
      }

      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        ElMessage.error('Tipo de archivo no permitido')
        return false
      }

      return true
    }

    const handleRepresentativeDocumentSuccess = (response, uploadFile, index) => {
      if (form.representatives[index]) {
        form.representatives[index].documentPath = response.url || response.document?.file_path
        form.representatives[index].documentFile = {
          name: uploadFile.name,
          url: response.url || response.document?.file_path
        }

        ElMessage.success('Documento del representante subido exitosamente')
      }
    }

    const fetchTeams = async () => {
      try {
        const response = await api.get('/teams')
        teams.value = response.data.teams || response.data
      } catch (error) {
        ElMessage.error('Error cargando equipos')
      }
    }

    const fetchDocumentTypes = async () => {
      try {
        const response = await api.get('/documents/types')
        documentTypes.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando tipos de documentos')
      }
    }

    const fetchPlayer = async () => {
      if (!isEdit.value) return

      try {
        loading.value = true
        const response = await api.get(`/players/${route.params.id}`)
        const player = response.data

        Object.assign(form, {
          ci: player.ci,
          firstName: player.first_name,
          lastName: player.last_name,
          email: player.email,
          phone: player.phone,
          passportNumber: player.passport_number,
          birthDate: player.birth_date,
          teamId: player.team_id,
          position: player.position,
          jerseyNumber: player.jersey_number,
          photoUrl: player.photo_url
        })

        // Cargar representantes si existen
        if (player.representatives && player.representatives.length > 0) {
          form.representatives = player.representatives.map(rep => ({
            id: rep.id,
            ci: rep.ci,
            firstName: rep.first_name,
            lastName: rep.last_name,
            email: rep.email,
            phone: rep.phone,
            documentPath: rep.document_path,
            documentFile: rep.document_path
              ? {
                name: rep.document_name || 'Documento',
                url: rep.document_path
              }
              : null
          }))
        }

        // Cargar documentos del jugador
        const docsResponse = await api.get(`/documents/player/${route.params.id}`)
        const playerDocs = docsResponse.data

        // Inicializar documentos requeridos
        const requiredTypes = documentTypes.value.filter(type => type.is_required)

        form.documents = [
          // Documentos requeridos
          ...requiredTypes.map(type => {
            const existingDoc = playerDocs.find(doc => doc.document_type_id === type.id)
            return {
              id: existingDoc?.id || null,
              documentTypeId: type.id,
              documentTypeName: type.name,
              file: existingDoc
                ? {
                  name: existingDoc.file_name,
                  url: existingDoc.file_path
                }
                : null,
              filePath: existingDoc?.file_path || null,
              expirationDate: existingDoc?.expiration_date || null,
              notes: existingDoc?.notes || '',
              isRequired: true
            }
          }),
          // Documentos opcionales existentes
          ...playerDocs
            .filter(doc => !requiredTypes.some(type => type.id === doc.document_type_id))
            .map(doc => {
              const docType = documentTypes.value.find(type => type.id === doc.document_type_id)
              return {
                id: doc.id,
                documentTypeId: doc.document_type_id,
                documentTypeName: docType?.name || 'Tipo desconocido',
                file: {
                  name: doc.file_name,
                  url: doc.file_path
                },
                filePath: doc.file_path,
                expirationDate: doc.expiration_date || null,
                notes: doc.notes || '',
                isRequired: false
              }
            })
        ]
      } catch (error) {
        ElMessage.error('Error cargando jugador')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const initializeRequiredDocuments = () => {
      const requiredTypes = documentTypes.value.filter(type => type.is_required)

      form.documents = requiredTypes.map(type => ({
        id: null,
        documentTypeId: type.id,
        documentTypeName: type.name,
        file: null,
        filePath: null,
        expirationDate: null,
        notes: '',
        isRequired: true
      }))
    }

    const addOptionalDocument = () => {
      if (!canAddMoreDocuments.value) return

      form.documents.push({
        id: null,
        documentTypeId: null,
        documentTypeName: '',
        file: null,
        filePath: null,
        expirationDate: null,
        notes: '',
        isRequired: false
      })
    }

    const removeOptionalDocument = (index) => {
      const docIndex = requiredDocuments.value.length + index
      form.documents.splice(docIndex, 1)
    }

    const updateDocumentTypeName = (doc) => {
      const docType = documentTypes.value.find(type => type.id === doc.documentTypeId)
      if (docType) {
        doc.documentTypeName = docType.name
      }
    }

    const beforeDocumentUpload = (file, docIndex) => {
      const isLt10M = file.size / 1024 / 1024 < 10
      if (!isLt10M) {
        ElMessage.error('El documento debe ser menor a 10MB')
        return false
      }

      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      if (!allowedTypes.includes(file.type)) {
        ElMessage.error('Tipo de archivo no permitido')
        return false
      }

      return true
    }

    const handleDocumentUploadSuccess = (response, uploadFile, docIndex) => {
      if (form.documents[docIndex]) {
        form.documents[docIndex].filePath = response.url || response.document?.file_path
        form.documents[docIndex].file = {
          name: uploadFile.name,
          url: response.url || response.document?.file_path
        }

        ElMessage.success('Documento subido exitosamente')
      }
    }

    const handleDocumentUploadError = (error) => {
      console.error('Error subiendo documento:', error)
      ElMessage.error('Error subiendo documento')
    }

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        // Validar documentos requeridos
        const missingRequiredDocs = requiredDocuments.value.filter(doc => !doc.filePath)
        if (missingRequiredDocs.length > 0) {
          ElMessage.error('Faltan documentos requeridos por subir')
          return
        }

        // Validar representante obligatorio para menores de edad
        if (isMinor.value) {
          if (form.representatives.length === 0) {
            ElMessage.error('Se requiere al menos un representante legal para menores de edad')
            return
          }

          const firstRep = form.representatives[0]
          if (!firstRep.ci || !firstRep.firstName || !firstRep.lastName || !firstRep.email || !firstRep.phone || !firstRep.documentPath) {
            ElMessage.error('Complete todos los datos del representante legal')
            return
          }
        }

        submitting.value = true

        const data = {
          ci: form.ci.trim(),
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone?.trim(),
          passportNumber: form.passportNumber?.trim(),
          birthDate: form.birthDate,
          teamId: form.teamId,
          position: form.position?.trim(),
          jerseyNumber: form.jerseyNumber,
          photoUrl: form.photoUrl,
          documents: form.documents
            .filter(doc => doc.filePath && doc.documentTypeId)
            .map(doc => ({
              id: doc.id,
              documentTypeId: doc.documentTypeId,
              filePath: doc.filePath,
              expirationDate: doc.expirationDate,
              notes: doc.notes?.trim()
            })),
          representatives: form.representatives
            .filter(rep => rep.ci && rep.firstName && rep.lastName)
            .map(rep => ({
              id: rep.id,
              ci: rep.ci.trim(),
              firstName: rep.firstName.trim(),
              lastName: rep.lastName.trim(),
              email: rep.email?.trim(),
              phone: rep.phone?.trim(),
              documentPath: rep.documentPath
            }))
        }

        let response

        if (isEdit.value) {
          response = await api.put(`/players/${route.params.id}`, data)
          ElMessage.success('Jugador actualizado exitosamente')
        } else {
          response = await api.post('/players', data)
          ElMessage.success('Jugador creado exitosamente')
        }

        router.push('/players')
      } catch (error) {
        console.error('Error submitting form:', error)
        ElMessage.error(isEdit.value ? 'Error actualizando jugador' : 'Error creando jugador')
      } finally {
        submitting.value = false
      }
    }

    onMounted(async () => {
      await fetchTeams()
      await fetchDocumentTypes()

      if (!isEdit.value) {
        initializeRequiredDocuments()
      } else {
        await fetchPlayer()
      }
    })

    return {
      formRef,
      loading,
      submitting,
      teams,
      documentTypes,
      isEdit,
      form,
      rules,
      playerAge,
      isMinor,
      showRepresentatives,
      canAddMoreRepresentatives,
      requiredDocuments,
      optionalDocuments,
      documentsCount,
      canAddMoreDocuments,
      uploadDocumentUrl,
      uploadHeaders,
      getRepresentativeRules,
      getAvailableDocumentTypes,
      addRepresentative,
      removeRepresentative,
      addOptionalDocument,
      removeOptionalDocument,
      updateDocumentTypeName,
      beforeDocumentUpload,
      beforeRepresentativeDocumentUpload,
      handleDocumentUploadSuccess,
      handleRepresentativeDocumentSuccess,
      handleDocumentUploadError,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.player-form-container {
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
  border: 1px solid #d1d5db;
  color: #6b7280;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.header-info {
  text-align: center;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 0.5rem;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}

.form-content {
  display: flex;
  justify-content: center;
}

.player-form {
  width: 100%;
  max-width: 1200px;
}

.form-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 2rem;
}

.form-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #fef2f2, #f9fafb);
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.25rem;
}

.card-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.form-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.card-content {
  padding: 2rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.form-item {
  margin-bottom: 0;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
  line-height: 1.5;
}

.form-input :deep(.el-input__wrapper),
.form-select :deep(.el-input__wrapper),
.form-datepicker :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid #d1d5db;
  transition: all 0.2s ease;
  padding: 0.75rem 1rem;
}

.form-input :deep(.el-input__wrapper):hover,
.form-select :deep(.el-input__wrapper):hover,
.form-datepicker :deep(.el-input__wrapper):hover {
  border-color: #dc2626;
}

.form-input :deep(.el-input__wrapper.is-focus),
.form-select :deep(.el-input__wrapper.is-focus),
.form-datepicker :deep(.el-input__wrapper.is-focus) {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.form-input :deep(.el-input__prefix) {
  color: #dc2626;
}

.form-select,
.form-datepicker {
  width: 100%;
}

.option-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.option-icon {
  color: #dc2626;
  font-size: 1rem;
}

.team-category {
  font-size: 0.75rem;
  color: #6b7280;
  margin-left: auto;
}

.form-number-input {
  width: 100%;
}

.form-number-input :deep(.el-input-number__decrease),
.form-number-input :deep(.el-input-number__increase) {
  background: #f9fafb;
  color: #6b7280;
  border: none;
  border-radius: 0.5rem;
}

.form-number-input :deep(.el-input-number__decrease):hover,
.form-number-input :deep(.el-input-number__increase):hover {
  background: #fef2f2;
  color: #dc2626;
}

/* Estilos para representantes */
.representatives-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.representative-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
}

.representative-item:hover {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.representative-item.required {
  border-left: 4px solid #dc2626;
}

.representative-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
}

.representative-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.representative-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.125rem;
  flex-shrink: 0;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.representative-icon.required {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
}

.representative-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.representative-title {
  font-weight: 600;
  color: #111827;
  font-size: 1rem;
}

.required-badge {
  background: #fef2f2;
  color: #dc2626;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
}

.optional-badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
}

.representative-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  align-items: start;
}

.document-upload-item {
  grid-column: 1 / -1;
}

.remove-btn {
  background: white;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background: #dc2626;
  color: white;
}

.add-representative-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  border: 2px dashed #d1d5db;
  border-radius: 1rem;
  background: #f9fafb;
  transition: all 0.2s ease;
}

.add-representative-section:hover {
  border-color: #dc2626;
  background: #fef2f2;
}

.add-representative-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.add-representative-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
}

.add-representative-help {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  text-align: center;
}

/* Resto de estilos existentes */
.photo-upload-container {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.photo-uploader {
  flex-shrink: 0;
}

.photo-help {
  flex: 1;
}

.photo-help-text {
  font-size: 1rem;
  color: #374151;
  margin: 0 0 0.5rem;
  font-weight: 500;
}

.photo-help-subtext {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.documents-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.documents-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.documents-section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #fecaca;
}

.document-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.2s ease;
}

.document-item:hover {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.document-item.required {
  border-left: 4px solid #dc2626;
}

.document-item.optional {
  border-left: 4px solid #3b82f6;
}

.document-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
}

.document-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.document-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.125rem;
  flex-shrink: 0;
}

.document-icon.required {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
}

.document-icon.optional {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.document-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.document-title {
  font-weight: 600;
  color: #111827;
  font-size: 1rem;
}

.document-required-badge {
  background: #fef2f2;
  color: #dc2626;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  width: fit-content;
}

.document-type-select {
  width: 100%;
}

.document-type-select :deep(.el-input__wrapper) {
  border-radius: 0.75rem;
  border: 1px solid #d1d5db;
  transition: all 0.2s ease;
}

.document-type-select :deep(.el-input__wrapper):hover {
  border-color: #dc2626;
}

.document-type-select :deep(.el-input__wrapper.is-focus) {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.document-form {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  align-items: start;
}

.document-upload-item {
  grid-column: 1;
}

.document-expiration {
  grid-column: 2;
}

.document-upload {
  width: 100%;
}

.upload-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.upload-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
}
.upload-btn:disabled {
  background: #d1d5db;
  color: #6b7280;
  transform: none;
}

.upload-tip {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.5rem;
}

.add-document-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  border: 2px dashed #d1d5db;
  border-radius: 1rem;
  background: #f9fafb;
  transition: all 0.2s ease;
}

.add-document-section:hover {
  border-color: #dc2626;
  background: #fef2f2;
}

.add-document-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.add-document-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
}

.add-document-btn:disabled {
  background: #d1d5db;
  color: #6b7280;
  transform: none;
}

.add-document-help {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  text-align: center;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 2rem 0;
  border-top: 1px solid #e5e7eb;
}

.cancel-btn {
  background: white;
  border: 1px solid #d1d5db;
  color: #6b7280;
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.submit-btn {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  border: none;
  color: white;
  border-radius: 0.75rem;
  padding: 0.75rem 1.5rem;
  transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #b91c1c, #991b1b);
  transform: translateY(-1px);
}

.submit-btn:disabled {
  background: #d1d5db;
  color: #6b7280;
  transform: none;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .card-header {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .card-content {
    padding: 1.5rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .photo-upload-container {
    flex-direction: column;
    text-align: center;
  }

  .representative-form {
    grid-template-columns: 1fr;
  }

  .document-form {
    grid-template-columns: 1fr;
  }

  .document-upload-item,
  .document-expiration {
    grid-column: 1;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .document-upload {
    /*margin-left: -80px;*/
    text-align: center;
    display: flex;
    justify-content: center;
    flex-direction: column;
  }

  .representative-form .document-upload-item > :deep(.el-form-item__label) {
    margin-bottom: 18px;
    margin: auto;
    white-space: nowrap;
  }

  .representative-form .document-upload-item .document-upload {
    margin-left: auto;
  }

  .document-form :deep(.el-form-item__content) {
    margin-left: 0!important;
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

  .document-item,
  .representative-item {
    padding: 1rem;
  }
}

.card-title {
  text-align: left;
}
</style>
