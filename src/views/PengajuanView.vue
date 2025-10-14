<template>
  <div class="pengajuan-container">
    <!-- Header -->
    <div class="header-section">
      <h2 class="page-title">Pengajuan</h2>
      <p class="page-description">Ajukan dan lacak permohonan cuti, surat sakit, dan izin Anda</p>
    </div>

    <!-- Tabs -->
    <div class="tab-navigation">
      <button 
        class="tab-button" 
        :class="{ active: activeTab === 'kirim' }"
        @click="activeTab = 'kirim'"
      >
        Kirim Pengajuan
      </button>
      <button 
        class="tab-button" 
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        History Pengajuan
      </button>
    </div>

    <!-- Form -->
    <div v-if="activeTab === 'kirim'" class="form-section">
      <form @submit.prevent="submitForm" class="request-form">
        <!-- Tipe Izin -->
        <div class="form-group">
          <label for="permissionType">Tipe Izin</label>
          <select v-model="form.permissionType" id="permissionType" class="form-select" required>
            <option value="">Pilih tipe</option>
            <option value="sakit">Surat Sakit</option>
            <option value="cuti">Cuti</option>
            <option value="izin">Izin</option>
          </select>
        </div>

        <!-- Date Range -->
        <div class="date-range">
          <div class="form-group">
            <label for="startDate">Dari Tanggal</label>
            <input 
              v-model="form.startDate" 
              type="date" 
              id="startDate" 
              class="form-input date-input"
              required
            >
          </div>
          <div class="form-group">
            <label for="endDate">Sampai Tanggal</label>
            <input 
              v-model="form.endDate" 
              type="date" 
              id="endDate" 
              class="form-input date-input"
              required
            >
          </div>
        </div>

        <!-- Alasan -->
        <div class="form-group">
          <label for="reason">Alasan</label>
          <textarea 
            v-model="form.reason" 
            id="reason" 
            placeholder="Tuliskan alasan Anda..."
            class="form-textarea"
            rows="4"
            required
          ></textarea>
        </div>

        <!-- Upload File -->
        <div class="form-group">
          <label>Kirim Bukti (opsional)</label>
          <input 
            ref="fileInput" 
            type="file" 
            @change="handleFileSelect" 
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            class="form-input"
          >
          <div v-if="selectedFile" class="selected-files">
            <div class="file-item">
              <span class="file-name">{{ selectedFile.name }}</span>
              <button type="button" @click="removeFile" class="remove-file-btn">×</button>
            </div>
          </div>
        </div>

        <!-- Checkbox -->
        <div class="form-group">
          <label class="checkbox-label">
            <input v-model="form.isUrgent" type="checkbox" class="form-checkbox">
            Tandai sebagai urusan mendesak
          </label>
        </div>

        <!-- Submit -->
        <button type="submit" class="submit-btn" :disabled="!isFormValid || isLoading">
          <span v-if="isLoading" class="loading-spinner">⏳</span>
          <span v-else class="btn-icon">✈</span>
          {{ isLoading ? 'Mengirim...' : 'Mengajukan Izin' }}
        </button>
      </form>
    </div>

    <!-- History -->
    <div v-else-if="activeTab === 'history'" class="history-section">
      <div class="request-history">
        <h3 class="history-title">Riwayat Pengajuan</h3>
        <p class="history-subtitle">Lihat status pengajuan Anda</p>

        <div v-if="isLoading" class="loading-state">
          <p>Memuat riwayat...</p>
        </div>

        <div v-else-if="requestHistory.length === 0" class="no-history">
          <p>Belum ada history pengajuan</p>
        </div>

        <div v-else class="history-list">
          <div v-for="request in requestHistory" :key="request.id" class="history-item">
            <div class="request-status">
              <span class="status-icon" :class="request.status.toLowerCase()">
                {{ getStatusIcon(request.status) }}
              </span>
              <span class="request-type">{{ request.permission_type }}</span>
              <span class="status-badge" :class="request.status.toLowerCase()">{{ request.status }}</span>
            </div>
            <div class="request-details">
              <div class="detail-row">
                <div class="detail-item">
                  <span class="detail-label">Dari</span>
                  <span class="detail-value">{{ request.start_date }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Sampai</span>
                  <span class="detail-value">{{ request.end_date }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Alasan</span>
                  <span class="detail-value">{{ request.reason }}</span>
                </div>
              </div>
              <div class="detail-row">
                <div class="detail-item">
                  <span class="detail-label">Dibuat</span>
                  <span class="detail-value">{{ request.created_at }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'PengajuanView',
  data() {
    return {
      activeTab: 'kirim',
      form: {
        permissionType: '',
        startDate: '',
        endDate: '',
        reason: '',
        isUrgent: false
      },
      selectedFile: null,
      requestHistory: [],
      isLoading: false
    }
  },
  computed: {
    isFormValid() {
      return this.form.permissionType && 
             this.form.startDate && 
             this.form.endDate && 
             this.form.reason.trim();
    }
  },
  mounted() {
    this.fetchHistory();
  },
  methods: {
    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file && file.size <= 10 * 1024 * 1024) {
        this.selectedFile = file;
      } else if (file) {
        alert('File terlalu besar. Maksimal 10MB.');
      }
    },
    removeFile() {
      this.selectedFile = null;
      this.$refs.fileInput.value = '';
    },
    getStatusIcon(status) {
      switch(status.toLowerCase()) {
        case 'approved': return '✓';
        case 'pending': return '⏳';
        case 'rejected': return '✗';
        default: return '●';
      }
    },
    async fetchHistory() {
      try {
        this.isLoading = true;
        const response = await api.get('/pengajuan');
        this.requestHistory = response.data;
      } catch (error) {
        console.error('Error fetching history:', error);
        this.requestHistory = [];
      } finally {
        this.isLoading = false;
      }
    },
    async submitForm() {
      if (!this.isFormValid) return;
      try {
        this.isLoading = true;

        const formData = new FormData();
        formData.append('permission_type', this.form.permissionType);
        formData.append('start_date', this.form.startDate);
        formData.append('end_date', this.form.endDate);
        formData.append('reason', this.form.reason);
        formData.append('is_urgent', this.form.isUrgent);

        if (this.selectedFile) {
          formData.append('photo', this.selectedFile);
        }

        await api.post('/pengajuan', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        // reset form
        this.form = {
          permissionType: '',
          startDate: '',
          endDate: '',
          reason: '',
          isUrgent: false
        };
        this.selectedFile = null;

        await this.fetchHistory();
        this.activeTab = 'history';
        alert('Pengajuan berhasil dikirim!');
      } catch (error) {
        console.error('Error submitting form:', error);
        alert('Gagal mengirim pengajuan. Silakan coba lagi.');
      } finally {
        this.isLoading = false;
      }
    }
  }
}
</script>
<style scoped>
.pengajuan-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

.header-section {
  background: linear-gradient(135deg, #ffeaa7, #fab1a0);
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 24px;
  text-align: center;
}

.page-title {
  font-size: 2rem;
  font-weight: bold;
  color: #2d3436;
  margin: 0 0 12px 0;
}

.page-description {
  color: #636e72;
  margin: 0;
  font-size: 1rem;
}

.tab-navigation {
  display: flex;
  background-color: #e9ecef;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 24px;
  gap: 4px;
}

.tab-button {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #6c757d;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-button.active {
  background: white;
  color: #495057;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.tab-button:hover {
  color: #495057;
}

.form-section {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.request-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  color: #495057;
  margin-bottom: 8px;
  font-size: 0.9rem;
}

.form-select,
.form-input,
.form-textarea {
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-select:focus,
.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #74b9ff;
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.date-range {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.file-upload-area {
  border: 2px dashed #dee2e6;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background-color: #f8f9fa;
}

.file-upload-area:hover {
  border-color: #74b9ff;
  background-color: #f1f8ff;
}

.upload-icon {
  color: #74b9ff;
  margin-bottom: 16px;
}

.upload-text {
  font-weight: 600;
  color: #495057;
  margin: 0 0 4px 0;
}

.upload-subtext {
  color: #6c757d;
  font-size: 0.875rem;
  margin: 0 0 16px 0;
}

.choose-files-btn {
  background: #74b9ff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.choose-files-btn:hover {
  background: #0984e3;
}

.selected-files {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f1f8ff;
  padding: 8px 12px;
  border-radius: 6px;
  border-left: 3px solid #74b9ff;
}

.file-name {
  color: #495057;
  font-size: 0.9rem;
}

.remove-file-btn {
  background: #ff7675;
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: normal;
  color: #6c757d;
  cursor: pointer;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #74b9ff;
}

.submit-btn {
  background: linear-gradient(135deg, #a29bfe, #6c5ce7);
  color: white;
  border: none;
  padding: 16px 32px;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(108, 92, 231, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon, .loading-spinner {
  font-size: 1.1rem;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* History Section Styles */
.history-section {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.history-title {
  font-size: 1.5rem;
  color: #2d3436;
  margin: 0 0 8px 0;
}

.history-subtitle {
  color: #636e72;
  margin: 0 0 32px 0;
}

.loading-state,
.no-history {
  text-align: center;
  padding: 40px;
  color: #6c757d;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  background: #fafbfc;
}

.request-status {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.status-icon {
  font-size: 1.2rem;
}

.status-icon.approved {
  color: #00b894;
}

.status-icon.pending {
  color: #fdcb6e;
}

.status-icon.rejected {
  color: #e17055;
}

.request-type {
  font-weight: 600;
  color: #2d3436;
  flex-grow: 1;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.approved {
  background: #d1f2eb;
  color: #00b894;
}

.status-badge.pending {
  background: #fef5e7;
  color: #e17055;
}

.status-badge.rejected {
  background: #fadbd8;
  color: #e74c3c;
}

.request-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 0.8rem;
  color: #6c757d;
  font-weight: 600;
}

.detail-value {
  color: #2d3436;
  white-space: pre-line;
  font-size: 0.9rem;
}

.attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-label {
  font-size: 0.8rem;
  color: #6c757d;
  font-weight: 600;
}

.attachment-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.attachment-item {
  background: #e3f2fd;
  color: #1976d2;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

/* Responsive */
@media (max-width: 768px) {
  .pengajuan-container {
    padding: 16px;
  }
  
  .date-range {
    grid-template-columns: 1fr;
  }
  
  .detail-row {
    grid-template-columns: 1fr;
  }
  
  .form-section,
  .history-section {
    padding: 20px;
  }
}
</style>