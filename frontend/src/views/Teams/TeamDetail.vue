<template>
  <div v-loading="loading" class="team-detail-container">
    <div v-if="team">
      <!-- Header -->
      <div class="team-detail-header">
        <div class="header-navigation">
          <el-button @click="$router.back()" class="back-btn">
            <el-icon><ArrowLeft /></el-icon>
            Volver
          </el-button>
        </div>

        <div class="header-content">
          <div class="team-main-info">
            <div class="team-avatar-large">
              {{ team.name.charAt(0).toUpperCase() }}
            </div>
            <div class="team-title-section">
              <h1 class="page-title">{{ team.name }}</h1>
              <div class="team-badges">
                <el-tag type="primary" class="category-badge">{{ team.category }}</el-tag>
                <el-tag :type="getGenderTagType(team.gender)" class="gender-badge">
                  {{ formatGender(team.gender) }}
                </el-tag>
              </div>
            </div>
          </div>

          <div class="header-actions">
            <el-button v-if="canUpdate" @click="$router.push(`/teams/${team.id}/edit`)" class="edit-btn">
              <el-icon><Edit /></el-icon>
              Editar
            </el-button>
            <el-button v-if="canDelete" @click="handleDelete" class="delete-btn">
              <el-icon><Delete /></el-icon>
              Eliminar
            </el-button>
          </div>
        </div>
      </div>

      <!-- Información del equipo -->
      <div class="team-content">
        <div class="content-grid">
          <!-- Información básica -->
          <div class="main-content">
            <div class="info-card">
              <div class="card-header">
                <h3 class="card-title">Información del Equipo</h3>
                <el-icon class="card-icon"><InfoFilled /></el-icon>
              </div>

              <div class="info-grid">
                <div class="info-item">
                  <label class="info-label">Nombre</label>
                  <div class="info-value">{{ team.name }}</div>
                </div>
                <div class="info-item">
                  <label class="info-label">Categoría</label>
                  <div class="info-value">{{ team.category }}</div>
                </div>
                <div class="info-item">
                  <label class="info-label">Género</label>
                  <div class="info-value">{{ formatGender(team.gender) }}</div>
                </div>
                <div class="info-item">
                  <label class="info-label">Fecha de Creación</label>
                  <div class="info-value">{{ formatDate(team.created_at) }}</div>
                </div>
              </div>

              <div v-if="team.description" class="description-section">
                <label class="info-label">Descripción</label>
                <div class="description-content">{{ team.description }}</div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="sidebar-content">
            <!-- Estadísticas -->
            <div class="stats-card">
              <div class="card-header">
                <h4 class="card-title">Estadísticas</h4>
                <el-icon class="card-icon"><DataAnalysis /></el-icon>
              </div>

              <div class="stats-list">
                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Total de Jugadores</span>
                    <span class="stat-value">{{ team.players?.length || 0 }}</span>
                  </div>
                  <div class="stat-icon-container total">
                    <el-icon class="stat-icon"><User /></el-icon>
                  </div>
                </div>

                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Jugadores Activos</span>
                    <span class="stat-value active">{{ team.players?.length || 0 }}</span>
                  </div>
                  <div class="stat-icon-container active">
                    <el-icon class="stat-icon"><Check /></el-icon>
                  </div>
                </div>

                <div class="stat-item">
                  <div class="stat-info">
                    <span class="stat-label">Promedio de Edad</span>
                    <span class="stat-value">{{ calculateAverageAge() }} años</span>
                  </div>
                  <div class="stat-icon-container age">
                    <el-icon class="stat-icon"><Calendar /></el-icon>
                  </div>
                </div>
              </div>
            </div>

            <!-- Acciones rápidas -->
            <div class="actions-card">
              <div class="card-header">
                <h4 class="card-title">Acciones Rápidas</h4>
                <el-icon class="card-icon"><Lightning /></el-icon>
              </div>

              <div class="actions-list">
                <el-button
                  v-if="canCreate"
                  @click="createConvocation"
                  class="action-button convocation"
                >
                  <el-icon><Message /></el-icon>
                  <span>Crear Convocatoria</span>
                </el-button>

                <el-button @click="exportPlayers" class="action-button !ml-0 export">
                  <el-icon><Download /></el-icon>
                  <span>Exportar Jugadores</span>
                </el-button>

                <el-button @click="generateReport" class="action-button !ml-0 report">
                  <el-icon><Document /></el-icon>
                  <span>Generar Reporte</span>
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- Lista de jugadores -->
        <div class="players-section">
          <div class="section-header">
            <div class="header-info">
              <h3 class="section-title">Jugadores del Equipo</h3>
              <p class="section-subtitle">{{ team.players?.length || 0 }} jugadores registrados</p>
            </div>
            <div class="header-actions">
              <el-button v-if="canCreate" @click="$router.push('/players/create')" class="add-player-btn">
                <el-icon><Plus /></el-icon>
                Agregar Jugador
              </el-button>
            </div>
          </div>

          <div class="players-content">
            <div v-if="!team.players || team.players.length === 0" class="empty-state">
              <el-icon class="empty-icon"><User /></el-icon>
              <div class="empty-title">No hay jugadores</div>
              <div class="empty-description">Este equipo no tiene jugadores asignados</div>
              <el-button v-if="canCreate" @click="$router.push('/players/create')" class="empty-action">
                <el-icon><Plus /></el-icon>
                Agregar Primer Jugador
              </el-button>
            </div>

            <div v-else class="players-table">
              <div class="table-container">
                <table class="data-table">
                  <thead class="table-header">
                    <tr>
                      <th class="table-header-cell">Jugador</th>
                      <th class="table-header-cell">Cédula</th>
                      <th class="table-header-cell">Posición</th>
                      <th class="table-header-cell">Número</th>
                      <th class="table-header-cell">Contacto</th>
                      <th class="table-header-cell">Estado</th>
                      <th class="table-header-cell">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="table-body">
                    <tr v-for="player in team.players" :key="player.id" class="table-row">
                      <td class="table-cell">
                        <div class="player-info">
                          <el-avatar :size="40" :src="player.photo_url" class="player-avatar">
                            {{ player.first_name[0] }}{{ player.last_name[0] }}
                          </el-avatar>
                          <div class="player-details">
                            <div class="player-name">{{ player.first_name }} {{ player.last_name }}</div>
                            <div class="player-age">{{ calculateAge(player.birth_date) }} años</div>
                          </div>
                        </div>
                      </td>
                      <td class="table-cell">
                        <div class="ci-info">{{ player.ci }}</div>
                      </td>
                      <td class="table-cell">
                        <el-tag v-if="player.position" type="info" size="small" class="position-tag">
                          {{ player.position }}
                        </el-tag>
                        <span v-else class="no-position">No especificada</span>
                      </td>
                      <td class="table-cell">
                        <div v-if="player.jersey_number" class="jersey-number">
                          <div class="jersey-icon">
                            <span class="number">#{{ player.jersey_number }}</span>
                          </div>
                        </div>
                        <span v-else class="no-number">Sin número</span>
                      </td>
                      <td class="table-cell">
                        <div class="contact-info">
                          <div class="contact-email">{{ player.email }}</div>
                          <div v-if="player.phone" class="contact-phone">{{ player.phone }}</div>
                        </div>
                      </td>
                      <td class="table-cell">
                        <el-tag type="success" size="small" class="status-tag">
                          Activo
                        </el-tag>
                      </td>
                      <td class="table-cell">
                        <div class="action-buttons">
                          <el-button
                            size="small"
                            @click="$router.push(`/players/${player.id}`)"
                            class="action-btn view mx-auto"
                          >
                            <el-icon><View /></el-icon>
                          </el-button>
                          <el-button
                            v-if="false"
                            size="small"
                            @click="sendMessage(player)"
                            class="action-btn message"
                          >
                            <el-icon><Message /></el-icon>
                          </el-button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog de convocatoria rápida -->
    <ConvocationQuickForm
      v-model="showConvocationDialog"
      :selected-players="team?.players || []"
      @created="handleConvocationCreated"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'
import {
  ArrowLeft,
  Edit,
  Delete,
  InfoFilled,
  DataAnalysis,
  User,
  Check,
  Calendar,
  Lightning,
  Message,
  Download,
  Document,
  Plus,
  View
} from '@element-plus/icons-vue'
import ConvocationQuickForm from '@/components/Convocations/ConvocationQuickForm.vue'
import api from '@/services/api'
import dayjs from 'dayjs'
import { utils, writeFile } from '@e965/xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export default {
  name: 'TeamDetail',
  components: {
    ArrowLeft,
    Edit,
    Delete,
    InfoFilled,
    DataAnalysis,
    User,
    Check,
    Calendar,
    Lightning,
    Message,
    Download,
    Document,
    Plus,
    View,
    ConvocationQuickForm
  },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const store = useStore()

    const loading = ref(false)
    const team = ref(null)
    const showConvocationDialog = ref(false)

    const teamId = computed(() => route.params.id)
    const user = computed(() => store.getters['auth/user'])
    const permissions = computed(() => user.value?.permissions || {})
    const canCreate = computed(() => permissions.value.create || permissions.value.all)
    const canUpdate = computed(() => permissions.value.update || permissions.value.all)
    const canDelete = computed(() => permissions.value.delete || permissions.value.all)

    const fetchTeam = async () => {
      try {
        loading.value = true
        const response = await api.get(`/teams/${teamId.value}`)
        team.value = response.data
      } catch (error) {
        ElMessage.error('Error cargando equipo')
        router.back()
      } finally {
        loading.value = false
      }
    }

    const formatDate = (date) => {
      return dayjs(date).format('DD/MM/YYYY')
    }

    const formatGender = (gender) => {
      const genderMap = {
        masculino: 'Masculino',
        femenino: 'Femenino',
        mixto: 'Mixto'
      }
      return genderMap[gender] || gender
    }

    const getGenderTagType = (gender) => {
      const typeMap = {
        masculino: 'primary',
        femenino: 'success',
        mixto: 'warning'
      }
      return typeMap[gender] || 'info'
    }

    const calculateAge = (birthDate) => {
      if (!birthDate) return 'N/A'
      return dayjs().diff(dayjs(birthDate), 'year')
    }

    const calculateAverageAge = () => {
      if (!team.value?.players || team.value.players.length === 0) return 0

      const ages = team.value.players
        .filter(player => player.birth_date)
        .map(player => calculateAge(player.birth_date))
        .filter(age => age !== 'N/A')

      if (ages.length === 0) return 0

      const sum = ages.reduce((total, age) => total + age, 0)
      return Math.round(sum / ages.length)
    }

    const handleDelete = async () => {
      try {
        await ElMessageBox.confirm(
          `¿Estás seguro de eliminar el equipo ${team.value.name}?`,
          'Confirmar eliminación',
          {
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
            type: 'warning'
          }
        )

        await api.delete(`/teams/${teamId.value}`)
        ElMessage.success('Equipo eliminado exitosamente')
        router.push('/teams')
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error('Error eliminando equipo')
        }
      }
    }

    const createConvocation = () => {
      if (!team.value.players || team.value.players.length === 0) {
        ElMessage.warning('Este equipo no tiene jugadores para convocar')
        return
      }
      showConvocationDialog.value = true
    }

    const exportPlayers = () => {
      if (!team.value.players || team.value.players.length === 0) {
        ElMessage.warning('Este equipo no tiene jugadores para exportar')
        return
      }

      try {
        const data = team.value.players.map(player => ({
          CI: player.ci,
          Nombre: player.first_name,
          Apellido: player.last_name,
          Email: player.email,
          Teléfono: player.phone,
          Posición: player.position,
          'Número de Camiseta': player.jersey_number,
          'Fecha de Nacimiento': player.birth_date,
          Edad: calculateAge(player.birth_date)
        }))

        const csv = convertToCSV(data)
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `jugadores-${team.value.name}-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        ElMessage.success('Jugadores exportados exitosamente')
      } catch (error) {
        ElMessage.error('Error exportando jugadores')
      }
    }

    const generateReport = async () => {
      try {
        // loading.value = true;

        // Obtener información más detallada para el reporte
        const [teamDetails, documentsReport] = await Promise.all([
          api.get(`/teams/${teamId.value}`),
          api.get(`/players/missing-documents?teamId=${teamId.value}`)
        ])

        const reportData = {
          team: teamDetails.data,
          players: teamDetails.data.players || [],
          documents: {
            missing: documentsReport.data.players || [],
            requiredTypes: documentsReport.data.required_document_types || [],
            compliance: !isNaN(documentsReport.data.compliance_percentage) ? documentsReport.data.compliance_percentage : 'N/A'
          },
          generatedAt: new Date().toLocaleTimeString([], { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        }

        // Mostrar diálogo de opciones de reporte
        try {
          await ElMessageBox({
            title: 'Opciones de Reporte',
            message: h('div', { class: 'report-options' }, [
              h('p', { style: 'margin-bottom: 15px;' }, 'Seleccione el formato del reporte:'),
              h('div', { style: 'display: flex; gap: 10px; justify-content: center;' }, [
                h(ElButton, {
                  type: 'success',
                  onClick: () => {
                    generateExcelReport(reportData)
                    // Cerrar el MessageBox resolviendo la promesa
                    // Usamos 'confirm' como acción para indicar que no fue cancelado
                    ElMessageBox.close('confirm')
                  }
                }, 'Generar Excel'),
                h(ElButton, {
                  type: 'primary',
                  onClick: () => {
                    printHTMLReport(reportData)
                    // Cerrar el MessageBox resolviendo la promesa
                    ElMessageBox.close('confirm')
                  }
                }, 'Imprimir Reporte')
              ])
            ]),
            showCancelButton: true,
            showConfirmButton: false,
            cancelButtonText: 'Cancelar',
            distinguishCancelAndClose: true
          })
        } catch (error) {
          // El usuario hizo clic en Cancelar o cerró el diálogo
          // No es necesario hacer nada aquí, ya que es una acción esperada
          if (error !== 'cancel' && error !== 'close') {
            throw error
          }
        }
      } catch (error) {
        ElMessage.error('Error generando reporte: ' + error.message)
      } finally {
        loading.value = false
      }
    }

    const generateExcelReport = (data) => {
      try {
        // Crear hoja de datos del equipo
        const teamSheet = utils.json_to_sheet([
          {
            'Nombre del Equipo': data.team.name,
            Categoría: data.team.category,
            Género: formatGender(data.team.gender),
            'Total Jugadores': data.team.players.length,
            'Cumplimiento Documental': `${data.documents.compliance}%`,
            'Fecha Generación': data.generatedAt
          }
        ])

        // Crear hoja de jugadores con documentos vencidos o faltantes
        const missingDocsSheet = utils.json_to_sheet(
          data.documents.missing.map(p => ({
            Jugador: `${p.first_name} ${p.last_name}`,
            Cédula: p.ci || 'N/A',
            Equipo: p.team_name,
            'Documentos Vencidos o Faltantes': p.missing_documents.join(', ')
          }))
        )

        // Crear hoja de todos los jugadores
        const playersSheet = utils.json_to_sheet(
          data.team.players.map(p => ({
            Nombre: `${p.first_name} ${p.last_name}`,
            Cédula: p.ci || 'N/A',
            Posición: p.position || 'N/A',
            Número: p.jersey_number || 'N/A',
            Edad: calculateAge(p.birth_date),
            Email: p.email || 'N/A',
            Teléfono: p.phone || 'N/A',
            'Fecha Nacimiento': p.birth_date ? formatDate(p.birth_date) : 'N/A'
          }))
        )

        // Crear libro de trabajo
        const workbook = utils.book_new()
        utils.book_append_sheet(workbook, teamSheet, 'Información del Equipo')
        utils.book_append_sheet(workbook, missingDocsSheet, 'Documentos Vencidos o Faltantes')
        utils.book_append_sheet(workbook, playersSheet, 'Todos los Jugadores')

        // Generar archivo XLSX
        writeFile(
          workbook,
          `reporte-${data.team.name}-${new Date().toISOString().split('T')[0]}.xlsx`,
          { compression: true }
        )

        ElMessage.success('Reporte Excel generado exitosamente')
      } catch (error) {
        ElMessage.error('Error generando Excel: ' + error.message)
      }
    }

    const generatePDFReport = async (data) => {
      try {
        // Crear elemento HTML temporal para el reporte
        const element = document.createElement('div')
        element.style.position = 'absolute'
        element.style.left = '-9999px'
        element.innerHTML = generateHTMLContent(data)
        document.body.appendChild(element)

        // Convertir HTML a canvas y luego a PDF
        const canvas = await html2canvas(element)
        document.body.removeChild(element)

        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm'
        })

        const imgProps = pdf.getImageProperties(imgData)
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
        pdf.save(`reporte-${data.team.name}-${new Date().toISOString().split('T')[0]}.pdf`)

        ElMessage.success('Reporte PDF generado exitosamente')
      } catch (error) {
        ElMessage.error('Error generando PDF: ' + error.message)
      }
    }

    const printHTMLReport = (data) => {
      // Crear ventana con el reporte HTML
      const win = window.open('', '_blank')
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Reporte del Equipo ${data.team.name}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            .header { margin-bottom: 30px; }
            .team-info { margin-bottom: 20px; }
            .section { margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .compliance-high { color: green; }
            .compliance-medium { color: orange; }
            .compliance-low { color: red; }
            @media print {
              body { padding: 0; font-size: 12pt; }
              .no-print { display: none !important; }
              table { page-break-inside: auto; }
              tr { page-break-inside: avoid; page-break-after: auto; }
            }
          </style>
        </head>
        <body onload="window.print();window.close()">
          ${generateHTMLContent(data)}
        </body>
        </html>
      `)
      win.document.close()
    }

    const generateHTMLContent = (data) => {
      return `
        <div class="header">
          <h1>Reporte del Equipo ${data.team.name}</h1>
          <p>Generado el ${data.generatedAt}</p>
        </div>
        
        <div class="team-info section">
          <h2>Información del Equipo</h2>
          <table>
            <tr><th>Nombre</th><td>${data.team.name}</td></tr>
            <tr><th>Categoría</th><td>${data.team.category}</td></tr>
            <tr><th>Género</th><td>${formatGender(data.team.gender)}</td></tr>
            <tr><th>Total de Jugadores</th><td>${data.team.players.length}</td></tr>
            <tr>
              <th>Cumplimiento Documental</th>
              <td class="${
  data.documents.compliance > 80
    ? 'compliance-high'
    : data.documents.compliance > 50 ? 'compliance-medium' : 'compliance-low'
}">
                ${data.documents.compliance}%
              </td>
            </tr>
          </table>
        </div>
        
        <div class="section">
          <h2>Documentos Vencidos o Faltantes</h2>
          ${data.documents.missing.length > 0
    ? `
            <p>${data.documents.missing.length} jugadores con documentos vencidos o faltantes:</p>
            <table>
              <tr>
                <th>Jugador</th>
                <th>Cédula</th>
                <th>Documentos Vencidos o Faltantes</th>
              </tr>
              ${data.documents.missing.map(p => `
                <tr>
                  <td>${p.first_name} ${p.last_name}</td>
                  <td>${p.ci || 'N/A'}</td>
                  <td>${p.missing_documents.join(', ')}</td>
                </tr>
              `).join('')}
            </table>
          `
    : '<p>Todos los jugadores tienen sus documentos al día.</p>'}
        </div>
        
        <div class="section">
          <h2>Lista Completa de Jugadores</h2>
          <table>
            <tr>
              <th>Nombre</th>
              <th>Cédula</th>
              <th>Posición</th>
              <th>Número</th>
              <th>Edad</th>
              <th>Contacto</th>
            </tr>
            ${data.team.players.map(p => `
              <tr>
                <td>${p.first_name} ${p.last_name}</td>
                <td>${p.ci || 'N/A'}</td>
                <td>${p.position || 'N/A'}</td>
                <td>${p.jersey_number || 'N/A'}</td>
                <td>${calculateAge(p.birth_date)} años</td>
                <td>${p.email || ''} ${p.phone ? `<br>Tel: ${p.phone}` : ''}</td>
              </tr>
            `).join('')}
          </table>
        </div>
      `
    }

    const sendMessage = (player) => {
      ElMessage.success(`Enviando mensaje a ${player.first_name} ${player.last_name}`)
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
    }

    onMounted(() => {
      fetchTeam()
    })

    return {
      loading,
      team,
      showConvocationDialog,
      canCreate,
      canUpdate,
      canDelete,
      formatDate,
      formatGender,
      getGenderTagType,
      calculateAge,
      calculateAverageAge,
      handleDelete,
      createConvocation,
      exportPlayers,
      generateReport,
      sendMessage,
      handleConvocationCreated
    }
  }
}
</script>

<style scoped>
.team-detail-container {
  max-width: 1600px;
  margin: 0 auto;
}

.team-detail-header {
  margin-bottom: 2rem;
}

.header-navigation {
  margin-bottom: 1rem;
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

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
}

.header-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--wine-500), var(--wine-600));
}

.team-main-info {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex: 1;
}

.team-avatar-large {
  width: 5rem;
  height: 5rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 2rem;
  flex-shrink: 0;
  box-shadow: 0 4px 16px rgba(199, 62, 62, 0.2);
}

.team-title-section {
  flex: 1;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--warm-gray-900);
  margin: 0 0 0.75rem;
  line-height: 1.2;
}

.team-badges {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.category-badge {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
  font-weight: 500;
}

.gender-badge {
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.edit-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.edit-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.delete-btn {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  transform: translateY(-1px);
}

.team-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.main-content {
  display: flex;
  flex-direction: column;
}

.info-card, .stats-card, .actions-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.card-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0;
}

.card-icon {
  color: var(--wine-600);
  font-size: 1.25rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  padding: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--warm-gray-600);
  margin-bottom: 0.5rem;
}

.info-value {
  font-size: 0.9375rem;
  color: var(--warm-gray-900);
  font-weight: 500;
}

.description-section {
  padding: 0 1.5rem 1.5rem;
  border-top: 1px solid var(--warm-gray-200);
  margin-top: 1rem;
  padding-top: 1.5rem;
}

.description-content {
  font-size: 0.9375rem;
  color: var(--warm-gray-700);
  line-height: 1.6;
  background: var(--warm-gray-50);
  padding: 1rem;
  border-radius: 0.5rem;
  border-left: 3px solid var(--wine-500);
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stats-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: var(--warm-gray-50);
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: var(--wine-50);
  transform: translateX(4px);
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  font-weight: 500;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--warm-gray-900);
}

.stat-value.active {
  color: #059669;
}

.stat-icon-container {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-container.total {
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
}

.stat-icon-container.active {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-icon-container.age {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.stat-icon {
  color: white;
  font-size: 1.125rem;
}

.actions-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.action-button {
  width: 100%;
  justify-content: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
  font-weight: 500;
}

.action-button.convocation {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border: none;
  color: white;
}

.action-button.convocation:hover {
  background: linear-gradient(135deg, #d97706, #b45309);
  transform: translateY(-1px);
}

.action-button.export {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  color: white;
}

.action-button.export:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
}

.action-button.report {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
}

.action-button.report:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.players-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid var(--warm-gray-200);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--warm-gray-200);
  background: var(--warm-gray-50);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--warm-gray-900);
  margin: 0 0 0.25rem;
}

.section-subtitle {
  font-size: 0.875rem;
  color: var(--warm-gray-600);
  margin: 0;
}

.add-player-btn {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.add-player-btn:hover {
  background: linear-gradient(135deg, var(--wine-700), var(--wine-800));
  transform: translateY(-1px);
}

.players-content {
  min-height: 400px;
}

.empty-state {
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

.empty-description {
  font-size: 0.875rem;
  color: var(--warm-gray-500);
  margin-bottom: 2rem;
}

.empty-action {
  background: linear-gradient(135deg, var(--wine-600), var(--wine-700));
  border: none;
  color: white;
  border-radius: 0.75rem;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header {
  background: var(--warm-gray-50);
}

.table-header-cell {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: var(--warm-gray-800);
  border-bottom: 1px solid var(--warm-gray-200);
  white-space: nowrap;
}

.table-body {
  background: white;
}

.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background: var(--wine-50);
}

.table-cell {
  padding: 1rem;
  border-bottom: 1px solid var(--warm-gray-200);
  vertical-align: top;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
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
  font-weight: 500;
  color: var(--warm-gray-900);
  line-height: 1.2;
}

.player-age {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
  margin-top: 0.25rem;
}

.ci-info {
  font-weight: 500;
  color: var(--warm-gray-900);
  font-family: monospace;
}

.position-tag {
  background: var(--wine-100);
  color: var(--wine-700);
  border: 1px solid var(--wine-200);
}

.no-position {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
}

.jersey-number {
  display: flex;
  align-items: center;
  justify-content: center;
}

.jersey-icon {
  width: 2rem;
  height: 2rem;
  background: linear-gradient(135deg, var(--wine-500), var(--wine-600));
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.75rem;
}

.no-number {
  color: var(--warm-gray-400);
  font-style: italic;
  font-size: 0.875rem;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.contact-email {
  font-size: 0.875rem;
  color: var(--warm-gray-900);
}

.contact-phone {
  font-size: 0.8rem;
  color: var(--warm-gray-500);
}

.status-tag {
  background: #f0fdf4;
  color: #16a34a;
  border: 1px solid #bbf7d0;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn.view {
  background: var(--wine-50);
  border: 1px solid var(--wine-200);
  color: var(--wine-600);
}

.action-btn.view:hover {
  background: var(--wine-600);
  color: white;
}

.action-btn.message {
  background: #fef3c7;
  border: 1px solid #fde68a;
  color: #d97706;
}

.action-btn.message:hover {
  background: #d97706;
  color: white;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .sidebar-content {
    order: -1;
  }

  .stats-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }

  .actions-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1.5rem;
  }

  .team-main-info {
    flex-direction: column;
    text-align: center;
  }

  .header-actions {
    justify-content: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .section-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .table-container {
    overflow-x: auto;
  }

  .action-buttons {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .team-avatar-large {
    width: 4rem;
    height: 4rem;
    font-size: 1.5rem;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .stats-list,
  .actions-list {
    grid-template-columns: 1fr;
  }
}

/* Añadir al final del bloque de estilos */
.report-options {
  padding: 10px;
}

.report-options .el-button {
  margin: 0 5px;
}

@media print {
  body {
    padding: 20px;
    font-size: 12pt;
  }

  .no-print {
    display: none !important;
  }

  table {
    page-break-inside: auto;
  }

  tr {
    page-break-inside: avoid;
    page-break-after: auto;
  }
}
</style>
