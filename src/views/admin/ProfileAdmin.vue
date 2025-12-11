<template>
  <div class="profile-admin">
    <div class="container">
      <h1 class="page-title">profil</h1>

      <div class="profile-layout">
        <!-- Left Column -->
        <div class="left-column">
          <!-- Personal Information Card -->
          <div class="info-card">
            <div class="card-header">
              <h2>informasi pribadi</h2>
              <button class="edit-btn" @click="toggleEdit">
                <i class="fas fa-edit"></i>
                {{ isEditing ? 'Batal' : 'Edit' }}
              </button>
            </div>
            <div class="card-content">
              <div class="form-grid">
                <div class="form-group">
                  <label>nama lengkap</label>
                  <input 
                    v-model="userInfo.fullName" 
                    type="text" 
                    :readonly="!isEditing"
                    class="form-input"
                    :class="{ 'editable': isEditing }"
                  />
                </div>
                <div class="form-group">
                  <label>ID Admin (NIP)</label>
                  <input 
                    v-model="userInfo.employeeId" 
                    type="text" 
                    readonly
                    class="form-input disabled-field"
                  />
                </div>
                <div class="form-group">
                  <label>alamat email</label>
                  <input 
                    v-model="userInfo.email" 
                    type="email" 
                    :readonly="!isEditing"
                    class="form-input"
                    :class="{ 'editable': isEditing }"
                  />
                </div>
                <div class="form-group">
                  <label>nomor telepon</label>
                  <input 
                    v-model="userInfo.phone" 
                    type="tel" 
                    :readonly="!isEditing"
                    class="form-input"
                    :class="{ 'editable': isEditing }"
                  />
                </div>
                <div class="form-group">
                  <label>username</label>
                  <input 
                    v-model="userInfo.username" 
                    type="text" 
                    :readonly="!isEditing"
                    class="form-input"
                    :class="{ 'editable': isEditing }"
                  />
                </div>
                <div class="form-group">
                  <label>tanggal gabung</label>
                  <input 
                    v-model="userInfo.joinDate" 
                    type="date" 
                    readonly
                    class="form-input disabled-field"
                  />
                </div>
              </div>
              <div class="form-actions" v-if="isEditing">
                <button @click="saveChanges" class="save-btn">
                  <i class="fas fa-save"></i>
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column -->
        <div class="right-column">
          <!-- Profile Card -->
          <div class="profile-card">
            <div class="profile-avatar">
              <div class="avatar-circle">
                <!-- Tampilkan avatar: preview upload > dari server > default -->
                <img 
                  v-if="customAvatarPreview || profilePhotoUrl"
                  :src="customAvatarPreview || profilePhotoUrl" 
                  alt="Avatar"
                  class="custom-avatar"
                />
                <!-- Icon fallback jika tidak ada foto sama sekali -->
                <i v-else class="fas fa-user user-icon"></i>
              </div>
              <div class="edit-avatar-btn" @click="openAvatarModal">
                <i class="fas fa-pen"></i>
              </div>
            </div>
            <div class="profile-info">
              <h3>{{ userInfo.fullName || 'Admin' }}</h3>
              <p class="profile-role">Administrator</p>
              <p class="profile-id">ID: {{ userInfo.employeeId || 'ADMIN001' }}</p>
            </div>
          </div>
        </div>

        <!-- Devices Card -->
        <div class="devices-section">
          <div class="devices-card">
            <div class="devices-header">
              <h3>
                <i class="fas fa-shield-alt"></i>
                perangkat yang terdaftar
              </h3>
            </div>
            <div class="devices-list">
              <div v-if="devices.length === 0" class="no-devices">
                <div class="no-devices-icon">
                  <i class="fas fa-laptop"></i>
                </div>
                <p>Belum ada perangkat yang terdaftar</p>
                <small>Tambahkan perangkat baru untuk memulai</small>
              </div>
              <div v-else v-for="device in devices" :key="device.id" class="device-item">
                <div class="device-icon">
                  <i :class="device.icon"></i>
                </div>
                <div class="device-info">
                  <h4>{{ device.name }}</h4>
                  <p>{{ device.description }}</p>
                </div>
                <div class="device-status">
                  <button 
                    class="device-toggle-btn" 
                    @click="toggleDeviceStatus(device)"
                    :class="{ active: device.status === 'active' }"
                  >
                    {{ device.status === 'active' ? 'aktif' : 'nonaktif' }}
                  </button>
                </div>
              </div>
            </div>
            <button @click="showDeviceModal = true" class="add-device-btn">
              <i class="fas fa-plus"></i>
              Tambah Perangkat Baru
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Avatar -->
      <div v-if="showAvatarModal" class="modal-overlay">
        <div class="modal-content avatar-modal">
          <div class="modal-header">
            <h3>Ubah Foto Profil</h3>
            <button class="close-btn" @click="closeAvatarModal">×</button>
          </div>
          
          <div class="modal-body">
            <!-- Custom Photo Upload -->
            <div class="custom-avatar-section">
              <h4>Upload Foto Profil</h4>
              <div class="upload-area" @click="triggerFileInput" :class="{ 'has-image': customAvatarPreview }">
                <div v-if="!customAvatarPreview" class="upload-placeholder">
                  <i class="fas fa-camera"></i>
                  <p>Klik untuk upload foto</p>
                  <small>Format: JPG, PNG (max 2MB)</small>
                </div>
                <img v-else :src="customAvatarPreview" alt="Preview" class="avatar-preview">
                <input 
                  type="file" 
                  ref="fileInput"
                  @change="handleFileSelect"
                  accept="image/*"
                  class="file-input"
                >
              </div>
              <button 
                v-if="customAvatarPreview" 
                @click="saveCustomAvatar" 
                class="btn-save upload-btn"
                :disabled="uploadLoading"
              >
                <i class="fas fa-save"></i>
                {{ uploadLoading ? 'Mengunggah...' : 'Simpan Foto' }}
              </button>
              
              <!-- Tombol Hapus Foto jika sudah ada foto -->
              <button 
                v-if="profilePhotoUrl && profilePhotoUrl !== '/default-avatar.png'" 
                @click="deleteAvatar" 
                class="btn-delete upload-btn"
                :disabled="deleteLoading"
              >
                <i class="fas fa-trash"></i>
                {{ deleteLoading ? 'Menghapus...' : 'Hapus Foto' }}
              </button>
            </div>
          </div>

          <div class="modal-actions">
            <button class="btn-cancel" @click="closeAvatarModal">Batal</button>
          </div>
        </div>
      </div>

      <!-- Modal Tambah Device -->
      <div v-if="showDeviceModal" class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Tambah Perangkat Baru</h3>
            <button class="close-btn" @click="closeDeviceModal">×</button>
          </div>
          <div class="modal-body">
            <input 
              type="text" 
              v-model="newDeviceName" 
              placeholder="Masukkan nama perangkat"
              @keyup.enter="confirmAddDevice"
              class="modal-input"
            >
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeviceModal">Batal</button>
            <button class="btn-save" @click="confirmAddDevice" :disabled="!newDeviceName">
              Simpan
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import api from '@/services/api.js'

export default {
  name: 'ProfileAdmin',
  setup() {
    const isEditing = ref(false)
    const showDeviceModal = ref(false)
    const showAvatarModal = ref(false)
    const newDeviceName = ref('')
    const customAvatarPreview = ref(null)
    const selectedFile = ref(null)
    const uploadLoading = ref(false)
    const deleteLoading = ref(false)
    const profilePhotoUrl = ref('/default-avatar.png')
    
    const originalUserInfo = reactive({})
    const userInfo = reactive({
      fullName: '',
      employeeId: '',
      email: '',
      phone: '',
      username: '',
      joinDate: ''
    })
    
    const devices = ref([])

    const loadUserProfile = async () => {
      try {
        const response = await api.get('/admin/me')
        const data = response.data
        
        userInfo.fullName = data.full_name || ''
        userInfo.employeeId = data.nip || ''
        userInfo.email = data.email || ''
        userInfo.phone = data.no_tlp || ''
        userInfo.username = data.username || ''
        userInfo.joinDate = data.join_date || ''
        
        // Load profile photo
        if (data.photo) {
          profilePhotoUrl.value = data.photo
        } else if (data.photo_url) {
          try {
            const photoResponse = await api.get('/admin/profile/photo', { 
              responseType: 'blob' 
            })
            profilePhotoUrl.value = URL.createObjectURL(photoResponse.data)
          } catch (error) {
            console.error('Gagal memuat foto profil:', error)
            profilePhotoUrl.value = '/default-avatar.png'
          }
        }
      } catch (error) {
        console.error('Gagal memuat profil admin:', error)
        alert('Gagal memuat data profil admin')
      }
    }

    const loadDevices = async () => {
      try {
        const response = await api.get('/admin/devices')
        devices.value = response.data.map(d => ({
          id: d.id,
          name: d.label,
          description: d.device_id,
          icon: 'fas fa-laptop',
          status: d.is_active ? 'active' : 'inactive',
          is_active: d.is_active
        }))
      } catch (error) {
        console.error('Gagal memuat perangkat:', error)
      }
    }

    const saveChanges = async () => {
      try {
        await api.put('/admin/profile', {
          full_name: userInfo.fullName,
          email: userInfo.email,
          no_tlp: userInfo.phone,
          username: userInfo.username,
          employee_id: userInfo.employeeId
        })

        alert('Perubahan berhasil disimpan!')
        isEditing.value = false
        await loadUserProfile()
      } catch (error) {
        console.error('Error saving changes:', error)
        alert('Gagal menyimpan perubahan profil')
      }
    }

    const confirmAddDevice = async () => {
      if (!newDeviceName.value.trim()) {
        alert('Nama perangkat wajib diisi!')
        return
      }
      
      try {
        await api.post('/admin/devices', { 
          label: newDeviceName.value.trim() 
        })
        
        alert('Perangkat baru berhasil ditambahkan!')
        await loadDevices()
        closeDeviceModal()
      } catch (error) {
        console.error('Gagal menambah perangkat:', error)
        alert('Gagal menambah perangkat baru')
      }
    }

    const toggleDeviceStatus = async (device) => {
      try {
        await api.put(`/admin/devices/${device.id}`, { 
          is_active: !device.is_active 
        })
        await loadDevices()
      } catch (error) {
        console.error('Gagal mengubah status perangkat:', error)
      }
    }

    // Avatar Methods
    const openAvatarModal = () => {
      showAvatarModal.value = true
      customAvatarPreview.value = null
      selectedFile.value = null
    }

    const closeAvatarModal = () => {
      showAvatarModal.value = false
      customAvatarPreview.value = null
      selectedFile.value = null
      uploadLoading.value = false
      deleteLoading.value = false
    }

    const triggerFileInput = () => {
      document.querySelector('.file-input').click()
    }

    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file) {
        // Validasi ukuran file (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
          alert('Ukuran file maksimal 2MB!')
          return
        }

        // Validasi tipe file
        if (!file.type.startsWith('image/')) {
          alert('File harus berupa gambar!')
          return
        }

        selectedFile.value = file
        const reader = new FileReader()
        
        reader.onload = (e) => {
          customAvatarPreview.value = e.target.result
        }
        
        reader.readAsDataURL(file)
      }
    }

    const saveCustomAvatar = async () => {
      if (!selectedFile.value) {
        alert('Pilih foto terlebih dahulu!')
        return
      }

      uploadLoading.value = true

      const formData = new FormData()
      formData.append('photo', selectedFile.value)

      try {
        await api.post('/admin/profile/photo', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        // Refresh profile photo
        await loadUserProfile()
        closeAvatarModal()
        alert('Foto profil berhasil diunggah!')
      } catch (error) {
        console.error('Gagal upload foto:', error)
        alert('Upload gagal. Pastikan server sedang berjalan.')
      } finally {
        uploadLoading.value = false
      }
    }

    const deleteAvatar = async () => {
      if (!confirm('Apakah Anda yakin ingin menghapus foto profil?')) {
        return
      }

      deleteLoading.value = true

      try {
        await api.delete('/admin/profile/photo')
        profilePhotoUrl.value = '/default-avatar.png'
        closeAvatarModal()
        alert('Foto profil berhasil dihapus!')
      } catch (error) {
        console.error('Gagal menghapus foto:', error)
        alert('Gagal menghapus foto profil.')
      } finally {
        deleteLoading.value = false
      }
    }

    const closeDeviceModal = () => {
      showDeviceModal.value = false
      newDeviceName.value = ''
    }

    const toggleEdit = () => {
      if (!isEditing.value) {
        Object.assign(originalUserInfo, { ...userInfo })
      } else {
        // Cancel edit - restore original data
        Object.assign(userInfo, { ...originalUserInfo })
      }
      isEditing.value = !isEditing.value
    }

    onMounted(() => {
      loadUserProfile()
      loadDevices()
    })

    return {
      isEditing,
      showDeviceModal,
      showAvatarModal,
      newDeviceName,
      customAvatarPreview,
      selectedFile,
      uploadLoading,
      deleteLoading,
      profilePhotoUrl,
      userInfo,
      devices,
      toggleEdit,
      saveChanges,
      openAvatarModal,
      closeAvatarModal,
      triggerFileInput,
      handleFileSelect,
      saveCustomAvatar,
      deleteAvatar,
      confirmAddDevice,
      closeDeviceModal,
      toggleDeviceStatus
    }
  }
}
</script>

<style scoped>
/* Tambahkan style untuk avatar modal dan komponen avatar */
.profile-admin {
  padding: 20px;
  background-color: #f5f5f0;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 30px;
  text-transform: lowercase;
}

.profile-layout {
  display: grid;
  grid-template-columns: 1fr 350px;  /* ✅ TAMBAHKAN INI! */
  grid-template-rows: auto auto;
  gap: 30px;
  grid-template-areas: 
    "left right"
    "devices devices";
}

.left-column {
  display: flex;
  flex-direction: column;
}

.right-column {
  display: flex;
  flex-direction: column;
}

.devices-section { grid-area: devices; width: 100%; }

/* Card Styles */
.info-card,
.profile-card,
.devices-card {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border: 1px solid #e0e0e0;
  height: 100%;  /* ✅ TETAP ADA di sini */
  display: flex;
  flex-direction: column;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
  margin: 0;
  text-transform: lowercase;
}

.edit-btn {
  background: none;
  border: 1px solid #d1d5db;
  color: #6b7280;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.edit-btn:hover {
  border-color: #9333ea;
  color: #9333ea;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 8px;
  text-transform: lowercase;
  font-weight: 500;
}

.form-input {
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.9rem;
  background-color: #f9fafb;
  transition: all 0.3s ease;
}

.form-input.editable {
  background-color: white;
  border-color: #9333ea;
}

.form-input:focus {
  outline: none;
  border-color: #9333ea;
  background-color: white;
}

.form-input:readonly {
  background: #f9f9f9;
  color: #666;
  cursor: not-allowed;
}

.disabled-field {
  background: #f0f0f0 !important;
  color: #888 !important;
  cursor: not-allowed !important;
  border-color: #e0e0e0 !important;
}

.form-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.save-btn {
  background: #ec4899;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.save-btn:hover {
  background: #db2777;
}

/* Profile Card Styles */
.profile-card {
  background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
  color: white;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.profile-avatar {
  position: relative;
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
}

.avatar-circle {
  width: 80px;
  height: 80px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin: 0 auto;
  overflow: hidden;
}

.custom-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.user-icon {
  font-size: 30px;
  color: #7c3aed;
}

.edit-avatar-btn {
  position: absolute;
  bottom: -5px;
  right: -5px;
  width: 25px;
  height: 25px;
  background: #fbbf24;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 100;
}

.edit-avatar-btn:hover {
  transform: scale(1.1);
  background: #f59e0b;
}

.profile-info h3 {
  font-size: 1.2rem;
  margin-bottom: 5px;
  text-transform: lowercase;
}

.profile-role {
  font-size: 0.9rem;
  opacity: 0.9;
  margin-bottom: 5px;
}

.profile-id {
  font-size: 0.8rem;
  opacity: 0.8;
}

/* Devices Card */
.devices-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.devices-header h3 {
  font-size: 1rem;
  color: #333;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: lowercase;
  font-weight: 600;
}

.devices-header i {
  color: #7c3aed;
}

.devices-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.no-devices {
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
  grid-column: 1 / -1;
}

.no-devices-icon {
  width: 60px;
  height: 60px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  color: #9ca3af;
  font-size: 24px;
}

.no-devices p {
  font-size: 16px;
  margin-bottom: 8px;
  color: #374151;
}

.no-devices small {
  font-size: 12px;
  color: #9ca3af;
}

.device-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  transition: all 0.2s;
}

.device-item:hover {
  background: #e9ecef;
}

.device-icon {
  width: 40px;
  height: 40px;
  background: #e5f3ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0ea5e9;
  flex-shrink: 0;
}

.device-info {
  flex: 1;
  min-width: 0;
}

.device-info h4 {
  font-size: 0.9rem;
  margin: 0 0 4px 0;
  color: #333;
  text-transform: lowercase;
}

.device-info p {
  font-size: 0.8rem;
  color: #666;
  margin: 0;
  text-transform: lowercase;
}

.device-status {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.device-toggle-btn {
  background: #6b7280;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
}

.device-toggle-btn.active {
  background: #10b981;
}

.device-toggle-btn:hover {
  opacity: 0.8;
  transform: translateY(-1px);
}

.add-device-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #9333ea;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  width: 100%;
  transition: all 0.3s ease;
}

.add-device-btn:hover {
  background: #7c3aed;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
  box-sizing: border-box;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  min-width: 280px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  box-sizing: border-box;
  position: relative;
}

.avatar-modal {
  max-width: 450px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background: #f5f5f5;
}

.modal-body {
  padding: 24px;
}

/* Custom Avatar Upload */
.custom-avatar-section {
  margin-bottom: 20px;
}

.custom-avatar-section h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  text-align: left;
}

.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.upload-area:hover {
  border-color: #9333ea;
  background-color: #faf9ff;
}

.upload-area.has-image {
  border-style: solid;
  border-color: #10b981;
  padding: 10px;
}

.upload-placeholder {
  color: #6b7280;
}

.upload-placeholder i {
  font-size: 40px;
  margin-bottom: 10px;
  color: #9ca3af;
}

.upload-placeholder p {
  margin: 0;
  font-size: 14px;
}

.upload-placeholder small {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 5px;
  display: block;
}

.avatar-preview {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin: 0 auto;
}

.file-input {
  display: none;
}

.upload-btn {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.btn-delete {
  background: #d32f2f;
  color: white;
  border: none;
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-delete:hover:not(:disabled) {
  background: #c62828;
}

.btn-delete:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.modal-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  margin-bottom: 25px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.3s ease;
}

.modal-input:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
}

.btn-save,
.btn-cancel {
  flex: 1;
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  box-sizing: border-box;
}

.btn-save {
  background: #7c3aed;
  color: white;
}

.btn-save:hover:not(:disabled) {
  background: #6d28d9;
  transform: translateY(-1px);
}

.btn-save:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-cancel {
  background: #f3f4f6;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-cancel:hover {
  background: #e5e7eb;
  transform: translateY(-1px);
}

/* Responsive Design */
@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
    grid-template-areas: 
      "right"
      "left"
      "devices";
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .devices-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }

  .info-card,
  .devices-card,
  .profile-card {
    padding: 20px;
  }

  .modal-overlay {
    padding: 15px;
  }

  .modal-content {
    padding: 20px;
  }
}
</style>