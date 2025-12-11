<template>
  <div class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-content" @click.stop>
      <div class="form-header">
        <h3>absen kehadiran manual</h3>
        <p>Isi detail absensi Anda di bawah ini</p>
      </div>

      <form @submit.prevent="submitForm" class="check-in-form">
        <div class="form-row">
          <div class="form-group">
            <label><i class="fas fa-calendar"></i> Tanggal</label>
            <input 
              type="date" 
              v-model="formData.tanggal" 
              required 
              readonly
              class="readonly-field"
            />
            <small class="readonly-note">Tanggal tidak dapat diubah</small>
          </div>
          <div class="form-group">
            <label><i class="fas fa-clock"></i> Jam</label>
            <input 
              type="time" 
              v-model="formData.jam" 
              required 
              readonly
              class="readonly-field"
            />
            <small class="readonly-note">Jam tidak dapat diubah</small>
          </div>
        </div>

        <div class="file-upload">
          <div class="upload-area" @click="$refs.fileInput.click()">
            <div class="upload-icon">
              <i class="fas fa-cloud-upload-alt"></i>
            </div>
            <p>Seret dan jatuhkan file di sini atau klik untuk mencari</p>
            <small>Maksimal ukuran file: 16MB. Format yang didukung: PDF, JPG, PNG, DOC</small>
          </div>
          <input 
            ref="fileInput"
            type="file" 
            @change="handleFileUpload" 
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            style="display: none"
          />
          <button type="button" class="choose-files-btn" @click="$refs.fileInput.click()">
            Pilih file
          </button>
          <div v-if="formData.file" class="selected-file">
            <i class="fas fa-file"></i> {{ formData.file.name }}
          </div>
        </div>

        <div class="form-group notes-group">
          <label><i class="fas fa-sticky-note"></i> Catatan (Opsional)</label>
          <textarea 
            v-model="formData.notes" 
            placeholder="Tambahkan catatan untuk absensi..."
            rows="3"
          ></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-confirm" :disabled="loading">
            <i class="fas fa-check"></i> Konfirmasi Absen
          </button>
          <button type="button" @click="handleClose" class="btn-cancel">
            <i class="fas fa-times"></i> Kembali
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

// Gunakan defineEmits untuk Vue 3 Composition API
const emit = defineEmits(['close', 'submit'])

const loading = ref(false)
const formData = ref({
  tanggal: '',
  jam: '',
  file: null,
  notes: ''
})

// Function untuk format tanggal ke YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Function untuk format jam ke HH:MM
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

onMounted(() => {
  // Set tanggal dan jam saat ini secara otomatis
  const now = new Date()
  formData.value.tanggal = formatDate(now)
  formData.value.jam = formatTime(now)
})

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file && file.size > 16 * 1024 * 1024) {
    alert('File terlalu besar! Maksimal 16MB.')
    return
  }
  formData.value.file = file
}

const handleClose = () => {
  emit('close')
}

const handleOverlayClick = () => {
  emit('close')
}

const submitForm = async () => {
  if (!formData.value.tanggal || !formData.value.jam) {
    alert('Tanggal dan jam harus diisi!')
    return
  }

  loading.value = true
  try {
    const form = new FormData()
    form.append('tanggal', formData.value.tanggal)
    form.append('jam', formData.value.jam)
    form.append('reason', formData.value.notes)
    if (formData.value.file) {
      form.append('file', formData.value.file)
    }

    const token = localStorage.getItem('access_token')

    const response = await axios.post(
      "http://192.168.18.3:5000/attendance/manual",
      form,
      { headers: { Authorization: `Bearer ${token}` } }
    )

    const result = response.data.data
    console.log("Response dari backend:", result)

    emit('submit', result)

    alert(`Absen berhasil!\nTanggal: ${result.date}\nJam: ${result.checkin_at}\nMetode: ${result.lokasi_metode}`)
    emit('close')
  } catch (error) {
    console.error("Error submit:", error.response || error)
    if (error.response && error.response.status === 422) {
      alert('Token tidak valid atau kadaluarsa. Silakan login ulang.')
      localStorage.removeItem("access_token")
    } else {
      alert('Terjadi kesalahan saat mengirim data!')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.form-header {
  margin-bottom: 24px;
  text-align: center;
}

.form-header h3 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  text-transform: lowercase;
}

.form-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.check-in-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 6px;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.form-group input,
.form-group textarea {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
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

.notes-group {
  grid-column: 1 / -1;
}

.file-upload {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upload-area {
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  padding: 32px 16px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
  background: #f9fafb;
}

.upload-area:hover {
  border-color: #7c3aed;
  background: #faf7ff;
}

.upload-icon {
  font-size: 32px;
  color: #9ca3af;
  margin-bottom: 12px;
}

.upload-area p {
  margin: 0 0 4px;
  font-weight: 600;
  color: #374151;
}

.upload-area small {
  color: #6b7280;
  font-size: 12px;
}

.choose-files-btn {
  align-self: flex-start;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.choose-files-btn:hover {
  background: #e5e7eb;
}

.selected-file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f0f9ff;
  border: 1px solid #0ea5e9;
  border-radius: 6px;
  color: #0c4a6e;
  font-size: 13px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn-confirm,
.btn-cancel {
  flex: 1;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.15s;
  font-size: 14px;
}

.btn-confirm {
  background: #22c55e;
  border: 1px solid #22c55e;
  color: white;
}

.btn-confirm:hover:not(:disabled) {
  background: #16a34a;
  border-color: #16a34a;
}

.btn-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancel {
  background: #ef4444;
  border: 1px solid #ef4444;
  color: white;
}

.btn-cancel:hover {
  background: #dc2626;
  border-color: #dc2626;
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 16px;
    width: calc(100% - 32px);
  }
}
</style>