<template>
  <el-dialog
    v-model="visible"
    title="Crear Convocatoria"
    width="500px"
    @close="$emit('update:modelValue', false)"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item label="Título" prop="title">
        <el-input v-model="form.title" placeholder="Título de la convocatoria" />
      </el-form-item>

      <el-form-item label="Descripción" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="Descripción del evento"
        />
      </el-form-item>

      <el-form-item label="Fecha y Hora" prop="eventDate">
        <el-date-picker
          v-model="form.eventDate"
          type="datetime"
          placeholder="Seleccionar fecha y hora"
          style="width: 100%"
          format="DD/MM/YYYY HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="Ubicación" prop="location">
        <el-input v-model="form.location" placeholder="Lugar del evento" />
      </el-form-item>

      <el-form-item label="Enviar Email">
        <el-switch v-model="form.sendEmail" />
        <span class="form-help">Enviar notificación por correo a los jugadores</span>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">Cancelar</el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="loading"
        >
          Crear Convocatoria
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/services/api'

export default {
  name: 'ConvocationQuickForm',
  props: {
    modelValue: Boolean,
    selectedPlayers: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue', 'created'],
  setup (props, { emit }) {
    const formRef = ref()
    const loading = ref(false)

    const form = reactive({
      title: '',
      description: '',
      eventDate: null,
      location: '',
      sendEmail: true
    })

    const rules = {
      title: [
        { required: true, message: 'El título es requerido', trigger: 'blur' }
      ],
      eventDate: [
        { required: true, message: 'La fecha es requerida', trigger: 'change' }
      ]
    }

    const visible = computed({
      get: () => props.modelValue,
      set: (value) => emit('update:modelValue', value)
    })

    const handleSubmit = async () => {
      try {
        const valid = await formRef.value.validate()
        if (!valid) return

        loading.value = true

        const playerIds = props.selectedPlayers.map(p => p.id)

        await api.post('/convocations', {
          title: form.title,
          description: form.description,
          eventDate: form.eventDate,
          location: form.location,
          playerIds,
          sendEmail: form.sendEmail
        })

        // Reset form
        Object.assign(form, {
          title: '',
          description: '',
          eventDate: null,
          location: '',
          sendEmail: true
        })

        emit('created')
      } catch (error) {
        ElMessage.error('Error creando convocatoria')
      } finally {
        loading.value = false
      }
    }

    return {
      formRef,
      loading,
      form,
      rules,
      visible,
      handleSubmit
    }
  }
}
</script>

<style lang="scss" scoped>
.form-help {
  margin-left: 8px;
  font-size: 12px;
  color: #909399;
}

.dialog-footer {
  text-align: right;
}
</style>
