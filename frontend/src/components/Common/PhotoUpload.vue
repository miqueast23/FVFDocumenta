<template>
  <div class="photo-upload">
    <el-upload
      class="avatar-uploader"
      :action="uploadUrl"
      :headers="uploadHeaders"
      :show-file-list="false"
      :on-success="handleSuccess"
      :on-error="handleError"
      :before-upload="beforeUpload"
      accept="image/*"
    >
      <img v-if="imageUrl" :src="imageUrl" class="avatar" />
      <div v-else class="avatar-placeholder">
        <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
        <div class="upload-text">Subir Foto</div>
      </div>
    </el-upload>

    <div class="upload-tips">
      <p>Formatos soportados: JPG, PNG, GIF</p>
      <p>Tamaño máximo: 2MB</p>
    </div>

    <div v-if="imageUrl" class="photo-actions">
      <el-button size="small" @click="removePhoto">
        <el-icon><Delete /></el-icon>
        Eliminar
      </el-button>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'PhotoUpload',
  props: {
    modelValue: String,
    currentPhoto: String
  },
  emits: ['update:modelValue'],
  setup (props, { emit }) {
    const imageUrl = ref(props.currentPhoto || props.modelValue)

    const uploadUrl = computed(() => {
      return `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/players/upload`
    })

    const uploadHeaders = computed(() => {
      const token = localStorage.getItem('token')
      return token ? { Authorization: `Bearer ${token}` } : {}
    })

    watch(() => props.modelValue, (newValue) => {
      imageUrl.value = newValue
    })

    watch(() => props.currentPhoto, (newValue) => {
      if (newValue && !imageUrl.value) {
        imageUrl.value = newValue
      }
    })

    const beforeUpload = (file) => {
      const isImage = file.type.startsWith('image/')
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isImage) {
        ElMessage.error('Solo se permiten archivos de imagen')
        return false
      }

      if (!isLt2M) {
        ElMessage.error('El tamaño de la imagen debe ser menor a 2MB')
        return false
      }

      return true
    }

    const handleSuccess = (response) => {
      if (response.url) {
        imageUrl.value = import.meta.env.VITE_APP_URL + response.url
        emit('update:modelValue', imageUrl.value)
        ElMessage.success('Foto subida exitosamente')
      } else {
        ElMessage.error('Error subiendo la foto')
      }
    }

    const handleError = () => {
      ElMessage.error('Error subiendo la foto')
    }

    const removePhoto = () => {
      imageUrl.value = ''
      emit('update:modelValue', '')
    }

    return {
      imageUrl,
      uploadUrl,
      uploadHeaders,
      beforeUpload,
      handleSuccess,
      handleError,
      removePhoto
    }
  }
}
</script>

<style lang="scss" scoped>
.photo-upload {
  .avatar-uploader {
    :deep(.el-upload) {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.3s;

      &:hover {
        border-color: #409eff;
      }
    }
  }

  .avatar {
    width: 120px;
    height: 120px;
    object-fit: cover;
    display: block;
  }

  .avatar-placeholder {
    width: 120px;
    height: 120px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #8c939d;

    .avatar-uploader-icon {
      font-size: 28px;
      margin-bottom: 8px;
    }

    .upload-text {
      font-size: 12px;
    }
  }

  .upload-tips {
    margin-top: 8px;

    p {
      margin: 2px 0;
      font-size: 12px;
      color: #909399;
    }
  }

  .photo-actions {
    margin-top: 8px;
  }
}
</style>
