<template>
  <div class="profile-page">
    <div class="profile-content">
      <!-- User Profile Card -->
      <div class="user-profile-card">
  <div class="profile-avatar">
    <div class="avatar-circle">
      <!-- Tampilkan avatar: preview upload > dari server > default -->
      <img 
        :src="customAvatarPreview || profilePhotoUrl || '/default-avatar.png'" 
        alt="Avatar"
        class="custom-avatar"
      />
      <!-- Icon fallback jika tidak ada foto sama sekali -->
      <i v-if="!customAvatarPreview && !profilePhotoUrl" :class="user?.avatar_icon || 'fas fa-user user-icon'"></i>

      <div class="edit-badge" @click="openAvatarModal">
        <i class="fas fa-pencil-alt"></i>
      </div>
    </div>
  </div>
  <h3>{{ editableUser.full_name || 'kim iwan kebab' }}</h3>
  <p class="user-role">{{ user?.role || 'gatau' }}</p>
  <p class="user-id">id karyawan {{ editableUser.employee_id || 'Y476N3B' }}</p>
</div>

      <!-- Forms Section -->
      <div class="forms-section">
        <div class="form-card">
          <div class="form-header">
            <h2>informasi pribadi</h2>
            <div class="header-actions">
              <button class="download-btn" @click="downloadProfile">
                <i class="fas fa-download"></i>
                Download
              </button>
              <button class="edit-btn" @click="toggleEdit">
                <i class="fas fa-edit"></i>
                {{ isEditing ? 'Batal' : 'Edit' }}
              </button>
            </div>
          </div>
          
          <div class="form-grid">
            <div class="form-group">
              <label>nama lengkap</label>
              <input 
                type="text" 
                v-model="editableUser.full_name"
                :readonly="!isEditing"
                :class="{ editable: isEditing }"
              >
            </div>
            <div class="form-group">
              <label>ID karyawan (NIP)</label>
              <input 
                type="text" 
                v-model="editableUser.employee_id"
                readonly
                class="readonly-field"
              >
            </div>
            <div class="form-group">
              <label>alamat email</label>
              <input 
                type="email" 
                v-model="editableUser.email"
                :readonly="!isEditing"
                :class="{ editable: isEditing }"
              >
            </div>
            <div class="form-group">
              <label>nomor telepon</label>
              <input 
                type="tel" 
                v-model="editableUser.no_tlp"
                :readonly="!isEditing"
                :class="{ editable: isEditing }"
              >
            </div>
            <div class="form-group">
              <label>username</label>
              <input 
                type="text" 
                v-model="editableUser.username"
                :readonly="!isEditing"
                :class="{ editable: isEditing }"
              >
            </div>
            <div class="form-group">
              <label>tanggal gabung</label>
              <input 
                type="date" 
                v-model="editableUser.join_date"
                readonly
                class="readonly-field"
              >
            </div>
          </div>
          <button v-if="isEditing" @click="saveProfile" class="save-btn">
            <i class="fas fa-save"></i>
            simpan
          </button>
        </div>
      </div>

      <!-- Registered Devices -->
      <div class="devices-card">
        <h2>perangkat yang terdaftar</h2>
        
        <div class="device-list">
  <!-- Tampilkan pesan jika tidak ada device -->
  <div v-if="displayDevices.length === 0" class="no-devices-message">
    <div class="no-devices-icon">
      <i class="fas fa-laptop"></i>
    </div>
    <p>belum ada device yang tersedia</p>
    <small>Tambahkan perangkat baru untuk memulai</small>
  </div>
  
  <!-- Tampilkan device list jika ada device -->
  <div v-else class="device-items">
    <div v-for="device in displayDevices" :key="device.id" class="device-item">
      <div class="device-icon">
        <i :class="device.type === 'laptop' ? 'fas fa-laptop' : 'fas fa-mobile-alt'"></i>
      </div>
      <div class="device-info">
        <h4>{{ device.device_name }}</h4>
        <p>{{ device.status }}</p>
      </div>
      <button 
        class="device-action" 
        :class="{ active: device.is_active }"
        @click="toggleDeviceStatus(device)"
      >
        {{ device.is_active ? 'aktif' : 'nonaktif' }}
      </button>
    </div>
  </div>
</div>

        <!-- Buka modal -->
        <button @click="showDeviceModal = true" class="add-device-btn">
          <i class="fas fa-plus"></i>
          Tambahkan perangkat baru
        </button>
      </div>
    </div>

    <!-- Modal Pop Up -->
    <div v-if="showDeviceModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Tambah Perangkat Baru</h3>
        <input type="text" v-model="newDeviceName" placeholder="Masukkan nama perangkat">
        <div class="modal-actions">
          <button class="btn-save" @click="confirmRegisterDevice">Simpan</button>
          <button class="btn-cancel" @click="closeDeviceModal">Batal</button>
        </div>
      </div>
    </div>

    <!-- Modal Avatar -->
    <div v-if="showAvatarModal" class="modal-overlay">
      <div class="modal-content avatar-modal">
        <h3>Pilih Avatar</h3>
        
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
          <button v-if="customAvatarPreview" @click="saveCustomAvatar" class="btn-save upload-btn">
            <i class="fas fa-save"></i>
            Simpan Foto
          </button>
        </div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="closeAvatarModal">Batal</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api.js";

export default {
  name: "ProfileView",
  data() {
    return {
      user: null,
      editableUser: {
        full_name: '',
        employee_id: '',
        email: '',
        no_tlp: '',
        username: '',
        join_date: ''
      },
      devices: [],
      isEditing: false,
      showDeviceModal: false,
      newDeviceName: '',
      showAvatarModal: false,
      customAvatarPreview: null,
      selectedFile: null,
      profilePhotoUrl: '/default-avatar.png'
    };
  },
  computed: {
  displayDevices() {
    console.log('Computed - Devices:', this.devices);
    console.log('Computed - Length:', this.devices.length);
    return this.devices;
  }
},
  methods: {
    async fetchProfile() {
      try {
        const res = await api.get("/me");
        this.user = res.data;
        this.profilePhotoUrl = res.data.photo_url || '/default-avatar.png';
        this.editableUser = { 
          full_name: res.data.full_name,
          employee_id: res.data.nip,
          email: res.data.email,
          no_tlp: res.data.no_tlp,
          username: res.data.username,
          join_date: res.data.join_date
        };
        
        // Load custom avatar dari localStorage jika ada
        
      } catch (err) {
        console.error("Gagal ambil profil:", err);
        this.setDefaultUserData();
      }
    },
    setDefaultUserData() {
      this.editableUser = {
        full_name: 'name',
        employee_id: '00000000',
        email: 'example@gmail.com',
        no_tlp: '08XXXXXXXXX',
        username: 'username',
        join_date: '2002-03-15'
      };
      this.user = { ...this.editableUser };
    },
    async fetchDevices() {
      try {
        const res = await api.get("/devices");
        this.devices = res.data.map(d => ({
          id: d.id,
          device_id: d.device_id,
          device_name: d.label,
          type: d.label.toLowerCase().includes("phone") ? "phone" : "laptop",
          is_active: d.is_active,
          status: d.is_active ? 'perangkat aktif' : 'perangkat nonaktif'
        }));
      } catch {
        this.devices = [];
      }
    },
    toggleEdit() {
      this.isEditing = !this.isEditing;
      if (!this.isEditing) this.fetchProfile();
    },
    async saveProfile() {
      try {
        await api.put("/profile", this.editableUser);
        this.user = { ...this.user, ...this.editableUser };
        this.isEditing = false;
        alert("Profil berhasil diupdate!");
      } catch {
        alert("Gagal update profil. Simulasi berhasil.");
      }
    },
    // Method untuk download profile
    async downloadProfile() {
      try {
        const response = await api.get("/profile/idcard", {
          responseType: "blob",
        });

        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = `IDCard_${this.editableUser.full_name}.pdf`;
        link.click();

        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Gagal download ID Card:", error);
        alert("Gagal mendownload ID Card.");
      }
    },

    async toggleDeviceStatus(device) {
      try {
        const newStatus = !device.is_active;
        await api.put('/devices/${device.id}', { is_active: newStatus });
        device.is_active = newStatus;
        device.status = newStatus ? 'perangkat aktif' : 'perangkat nonaktif';
      } catch {
        device.is_active = !device.is_active;
        device.status = device.is_active ? 'perangkat aktif' : 'perangkat nonaktif';
      }
    },
  
    async confirmRegisterDevice() {
  if (!this.newDeviceName) {
    alert("Nama perangkat wajib diisi!");
    return;
  }
  try {
    const res = await api.post("/devices", {
      label: this.newDeviceName
    });

    console.log('Response dari API:', res.data); // DEBUG

    const newDevice = {
      id: res.data.id,
      device_id: res.data.device_id,
      device_name: res.data.label,
      type: this.newDeviceName.toLowerCase().includes("phone") ? "phone" : "laptop",
      is_active: true,
      status: "perangkat aktif"
    };

    console.log('New device object:', newDevice); // DEBUG

    // PASTIKAN device ditambahkan ke array
    this.devices.push(newDevice);
    
    console.log('Devices array setelah push:', this.devices); // DEBUG

    localStorage.setItem("device_id", res.data.device_id);

    this.closeDeviceModal();
    alert("Device berhasil didaftarkan!");
    
    // Refresh devices dari API untuk memastikan
    await this.fetchDevices();
    
  } catch (err) {
    console.error("Gagal daftar device:", err);
    alert("Gagal daftar perangkat. Coba lagi.");
  }
},
    closeDeviceModal() {
  this.showDeviceModal = false;
  this.newDeviceName = '';
  // Paksa update tampilan
  this.$forceUpdate();
},
    openAvatarModal() {
      this.showAvatarModal = true;
      this.customAvatarPreview = null;
      this.selectedFile = null;
    },
    closeAvatarModal() {
      this.showAvatarModal = false;
      this.customAvatarPreview = null;
      this.selectedFile = null;
    },
    triggerFileInput() {
      this.$refs.fileInput.click();
    },
    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file) {
        // Validasi ukuran file (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
          alert("Ukuran file maksimal 2MB!");
          return;
        }

        // Validasi tipe file
        if (!file.type.startsWith('image/')) {
          alert("File harus berupa gambar!");
          return;
        }

        this.selectedFile = file;
        const reader = new FileReader();
        
        reader.onload = (e) => {
          this.customAvatarPreview = e.target.result;
        };
        
        reader.readAsDataURL(file);
      }
    },
async saveCustomAvatar() {
  if (!this.selectedFile) {
    alert("Pilih foto terlebih dahulu!");
    return;
  }

  const formData = new FormData();
  formData.append("photo", this.selectedFile);

  try {
    await api.post("/profile/photo", formData);
    // Setelah berhasil, fetch ulang foto
    const photoRes = await api.get("/profile/photo", { responseType: "blob" });
    this.profilePhotoUrl = URL.createObjectURL(photoRes.data);
    this.closeAvatarModal();
    alert("Foto profil berhasil diunggah!");
  } catch (error) {
    console.error("Gagal upload foto:", error);
    alert("Upload gagal. Pastikan server Flask sedang berjalan.");
  }
}
  },
  async mounted() {
  await this.fetchProfile();
  await this.fetchDevices();

  try {
    const photoRes = await api.get("/profile/photo", { responseType: "blob" });
    this.profilePhotoUrl = URL.createObjectURL(photoRes.data);
  } catch {
    this.profilePhotoUrl = "/default-avatar.png";
  }
} // ✅ BENAR - tanpa koma
}
</script>

<style scoped>
.profile-page {
  max-width: 1400px;
  margin: 0 auto;
}

.profile-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 30px;
  align-items: start;
}

/* User Profile Card */
.user-profile-card {
  background: linear-gradient(135deg, #AE75DA 0%, #9333ea 100%);
  border-radius: 15px;
  padding: 30px;
  text-align: center;
  color: white;
  height: fit-content;
  position: relative;
  z-index: 100;
}

.profile-avatar {
  margin-bottom: 20px;
  position: relative;
  display: inline-block;
  z-index: 1000;
  isolation: isolate;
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
  /* overflow: hidden; ❌ HAPUS ATAU COMMENT INI */
  z-index: 1001;
}

.custom-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.user-icon {
  font-size: 30px;
  color: #9333ea;
}

.edit-badge {
  position: absolute;
  bottom: -5px;
  right: -5px;
  background: #fbbf24;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 100; /* ⭐ PALING PENTING - SET TINGGI */
}

.edit-badge:hover {
  transform: scale(1.1);
  background: #f59e0b;
}

.user-profile-card h3 {
  font-size: 18px;
  margin-bottom: 5px;
  font-weight: 600;
}

.user-role {
  opacity: 0.8;
  margin-bottom: 5px;
  font-size: 14px;
}

.user-id {
  font-size: 12px;
  opacity: 0.7;
}

/* Forms Section */
.forms-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0;
}

.form-card {
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  height: fit-content;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.form-header h2 {
  font-size: 16px;
  color: #1f2937;
  font-weight: 600;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.download-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #10b981;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.download-btn:hover {
  background: #059669;
  transform: translateY(-1px);
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  color: #6b7280;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.edit-btn:hover {
  border-color: #9333ea;
  color: #9333ea;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
  min-height: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 5px;
  text-transform: lowercase;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  background-color: #f9fafb;
  transition: all 0.3s ease;
}

.form-group input.editable {
  background-color: white;
  border-color: #9333ea;
}

.form-group input:focus {
  outline: none;
  border-color: #9333ea;
  background-color: white;
}

/* Style untuk field readonly */
.readonly-field {
  background-color: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
  border-color: #e5e7eb;
}

.readonly-field:focus {
  border-color: #e5e7eb;
  box-shadow: none;
}

.readonly-note {
  color: #6b7280;
  font-size: 12px;
  margin-top: 4px;
  display: block;
}

.save-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #ec4899;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  text-transform: lowercase;
  transition: all 0.3s ease;
}

.save-btn:hover {
  background: #db2777;
}

/* Devices Card */
.devices-card {
  grid-column: 1 / -1;
  background: white;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.devices-card h2 {
  font-size: 16px;
  color: #1f2937;
  margin-bottom: 20px;
  font-weight: 600;
}

.device-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.device-item:hover {
  border-color: #9333ea;
  background-color: #faf9ff;
}

.device-icon {
  width: 40px;
  height: 40px;
  background: #f3f4f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: #6b7280;
}

.device-info {
  flex: 1;
}

.device-info h4 {
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 2px;
  font-weight: 500;
}

.device-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.device-action {
  background: #6b7280;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.device-action.active {
  background: #10b981;
}

.device-action:hover {
  opacity: 0.8;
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
  margin-top: 15px;
  width: 100%;
  transition: all 0.3s ease;
}

.add-device-btn:hover {
  background: #7c3aed;
}

/* Modal Overlay */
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

/* Modal Content */
.modal-content {
  background: white;
  padding: 25px;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  min-width: 280px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  box-sizing: border-box;
  position: relative;
}

.avatar-modal {
  max-width: 450px;
}

/* Modal Title */
.modal-content h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #1f2937;
  font-weight: 600;
}

.modal-content h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  text-align: left;
}

/* Modal Input Field */
.modal-content input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  margin-bottom: 25px;
  font-size: 14px;
  box-sizing: border-box;
  transition: border-color 0.3s ease;
}

.modal-content input:focus {
  outline: none;
  border-color: #9333ea;
  box-shadow: 0 0 0 3px rgba(147, 51, 234, 0.1);
}

/* Modal Action Buttons */
.modal-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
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
  background: #ec4899;
  color: white;
}

.btn-save:hover {
  background: #db2777;
  transform: translateY(-1px);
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

/* Custom Avatar Upload */
.custom-avatar-section {
  margin-bottom: 20px;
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
}

/* No Devices Message */
.no-devices-message {
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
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

.no-devices-message p {
  font-size: 16px;
  margin-bottom: 8px;
  color: #374151;
}

.no-devices-message small {
  font-size: 12px;
  color: #9ca3af;
}

/* Responsive Design */
@media (max-width: 480px) {
  .modal-overlay {
    padding: 15px;
  }
  
  .modal-content {
    padding: 20px;
    max-width: none;
    margin: 0 auto;
  }
  
  .modal-content h3 {
    font-size: 16px;
    margin-bottom: 15px;
  }
  
  .modal-actions {
    flex-direction: column;
    gap: 10px;
  }
  
  .btn-save,
  .btn-cancel {
    width: 100%;
  }

  .upload-area {
    padding: 20px;
  }

  .avatar-preview {
    width: 100px;
    height: 100px;
  }

  .header-actions {
    flex-direction: column;
    gap: 8px;
  }

  .download-btn,
  .edit-btn {
    width: 100%;
    justify-content: center;
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 320px) {
  .modal-content {
    min-width: 260px;
    padding: 15px;
  }
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .profile-page {
    padding: 0 10px;
  }
  
  .profile-content {
    gap: 20px;
  }
  
  .form-card {
    padding: 20px;
  }
}
</style>