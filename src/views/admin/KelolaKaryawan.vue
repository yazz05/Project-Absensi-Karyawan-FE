<template>
  <div class="kelola-karyawan">
    <!-- Header Section -->
    <div class="header-section">
      <h1 class="page-title">Kelola Karyawan</h1>
      <p class="page-subtitle">Tambah, edit, dan kelola informasi karyawan</p>
    </div>

    <!-- Filter Section -->
    <div class="filter-card">
      <div class="filter-row">
        <div class="filter-group">
          <label class="filter-label">Tanggal</label>
          <div class="date-input-wrapper">
            <input type="date" v-model="filters.date" class="date-input" />
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Status</label>
          <select v-model="filters.status" class="status-select">
            <option value="">Semua status</option>
            <option value="aktif">Aktif</option>
            <option value="menunggu">Menunggu</option>
          </select>
        </div>

        <div class="filter-group">
          <label class="filter-label">Cari Karyawan</label>
          <input
            v-model="filters.search"
            class="search-type-select"
            placeholder="Nama atau NIP"
          />
        </div>

        <button @click="applyFilters" class="filter-btn">
          <i class="fa fa-filter" aria-hidden="true"></i>
          Filter
        </button>
      </div>
    </div>

    <!-- Table Section -->
    <div class="table-card">
      <div class="section-header">
        <h3 class="section-title">Daftar Karyawan</h3>
        <div class="action-buttons">
          <button class="btn-add" @click="openAddModal">
            ➕ Tambah Karyawan
          </button>
          <button class="btn-export" @click="exportData">
            ⬇ Export
          </button>
        </div>
      </div>

      <!-- Table Header -->
      <div class="table-header">
        <div class="table-column checkbox-col">
          <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
        </div>
        <div class="table-column employee-col">Karyawan</div>
        <div class="table-column nip-col">NIP</div>
        <div class="table-column date-col">Tanggal Bergabung</div>
        <div class="table-column status-col">Status</div>
        <div class="table-column action-col">Action</div>
      </div>

      <!-- Table Body -->
      <div class="table-body">
        <div
          v-for="employee in paginatedEmployees"
          :key="employee.id"
          class="table-row"
        >
          <div class="table-column checkbox-col">
            <input
              type="checkbox"
              v-model="selectedEmployees"
              :value="employee.id"
            />
          </div>

          <div class="table-column employee-col">
            <div class="employee-info">
              <img
                :src="employee.photo || employee.avatar"
                :alt="employee.name"
                class="employee-photo"
              />
              <div class="employee-details">
                <div class="employee-name">{{ employee.name }}</div>
                <div class="employee-email">{{ employee.email }}</div>
              </div>
            </div>
          </div>

          <div class="table-column nip-col">{{ employee.nip }}</div>
          <div class="table-column date-col">{{ employee.joinDate }}</div>
          <div class="table-column status-col">
            <span :class="['status-badge', employee.status]">
              {{ employee.status }}
            </span>
          </div>

          <div class="table-column action-col">
            <div class="action-buttons">
              <button
                class="action-btn edit-btn"
                @click="editEmployeePrompt(employee)"
                title="Edit"
              >
                ✏
              </button>
              <button
                class="action-btn key-btn"
                @click="changePasswordPrompt(employee)"
                title="Change Password"
              >
                <i class="fa fa-key" aria-hidden="true"></i>
              </button>
              <button
                class="action-btn delete-btn"
                @click="openDeleteModal(employee)"
                title="Delete"
              >
                🗑
              </button>
            </div>
          </div>
        </div>

        <div v-if="!employees.length" class="no-data">
          Tidak ada data karyawan.
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination">
        <button
          class="page-btn"
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage === 1"
        >
          ‹
        </button>

        <button
          v-for="page in visiblePages"
          :key="page"
          :class="['page-btn', { active: page === currentPage }]"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>

        <button
          class="page-btn"
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage === totalPages"
        >
          ›
        </button>
      </div>
    </div>

    <!-- Add Employee Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click="closeAddModal">
      <div class="modal-content add-modal" @click.stop>
        <div class="modal-header">
          <h3>Tambah Karyawan Baru</h3>
          <button class="close-btn" @click="closeAddModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="addUsername">Username *</label>
            <input
              type="text"
              id="addUsername"
              v-model="addForm.username"
              placeholder="Masukkan username"
              class="form-input"
              :class="{ 'error': addErrors.username }"
            />
            <div v-if="addErrors.username" class="error-message">
              {{ addErrors.username }}
            </div>
          </div>

          <div class="form-group">
            <label for="addFullName">Nama Lengkap *</label>
            <input
              type="text"
              id="addFullName"
              v-model="addForm.full_name"
              placeholder="Masukkan nama lengkap"
              class="form-input"
              :class="{ 'error': addErrors.full_name }"
            />
            <div v-if="addErrors.full_name" class="error-message">
              {{ addErrors.full_name }}
            </div>
          </div>

          <div class="form-group">
            <label for="addEmail">Email *</label>
            <input
              type="email"
              id="addEmail"
              v-model="addForm.email"
              placeholder="Masukkan email"
              class="form-input"
              :class="{ 'error': addErrors.email }"
            />
            <div v-if="addErrors.email" class="error-message">
              {{ addErrors.email }}
            </div>
          </div>

          <div class="form-group">
            <label for="addPhone">Nomor Telepon</label>
            <input
              type="text"
              id="addPhone"
              v-model="addForm.no_tlp"
              placeholder="Masukkan nomor telepon"
              class="form-input"
              :class="{ 'error': addErrors.no_tlp }"
            />
            <div v-if="addErrors.no_tlp" class="error-message">
              {{ addErrors.no_tlp }}
            </div>
          </div>

          <div class="form-group">
            <label for="addPassword">Password *</label>
            <input
              type="password"
              id="addPassword"
              v-model="addForm.password"
              placeholder="Masukkan password"
              class="form-input"
              :class="{ 'error': addErrors.password }"
            />
            <div v-if="addErrors.password" class="error-message">
              {{ addErrors.password }}
            </div>
          </div>

          <div class="form-group">
            <label for="addConfirmPassword">Konfirmasi Password *</label>
            <input
              type="password"
              id="addConfirmPassword"
              v-model="addForm.confirmPassword"
              placeholder="Konfirmasi password"
              class="form-input"
              :class="{ 'error': addErrors.confirmPassword }"
            />
            <div v-if="addErrors.confirmPassword" class="error-message">
              {{ addErrors.confirmPassword }}
            </div>
          </div>

          <div v-if="addError" class="error-message">
            {{ addError }}
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeAddModal">
            Batal
          </button>
          <button 
            class="btn-confirm" 
            @click="confirmAddEmployee"
            :disabled="!isAddFormValid || addLoading"
          >
            <span v-if="addLoading">Menyimpan...</span>
            <span v-else>Simpan Karyawan</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Success Modal for Add -->
    <div v-if="showSuccessModal" class="modal-overlay" @click="closeSuccessModal">
      <div class="modal-content success-modal" @click.stop>
        <div class="modal-body">
          <div class="success-content">
            <div class="success-icon">
              <i class="fa fa-check-circle" aria-hidden="true"></i>
            </div>
            <div class="success-message">
              <h3>Berhasil!</h3>
              <p>Karyawan baru berhasil ditambahkan ke sistem.</p>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-confirm" @click="closeSuccessModal">
            Oke
          </button>
        </div>
      </div>
    </div>

    <!-- Success Modal for Edit -->
    <div v-if="showEditSuccessModal" class="modal-overlay" @click="closeEditSuccessModal">
      <div class="modal-content success-modal" @click.stop>
        <div class="modal-body">
          <div class="success-content">
            <div class="success-icon">
              <i class="fa fa-check-circle" aria-hidden="true"></i>
            </div>
            <div class="success-message">
              <h3>Berhasil!</h3>
              <p>Data karyawan berhasil diperbarui.</p>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-confirm" @click="closeEditSuccessModal">
            Oke
          </button>
        </div>
      </div>
    </div>

    <!-- Success Modal for Delete -->
    <div v-if="showDeleteSuccessModal" class="modal-overlay" @click="closeDeleteSuccessModal">
      <div class="modal-content success-modal" @click.stop>
        <div class="modal-body">
          <div class="success-content">
            <div class="success-icon">
              <i class="fa fa-check-circle" aria-hidden="true"></i>
            </div>
            <div class="success-message">
              <h3>Berhasil!</h3>
              <p>Karyawan berhasil dihapus dari sistem.</p>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-confirm" @click="closeDeleteSuccessModal">
            Oke
          </button>
        </div>
      </div>
    </div>

    <!-- Password Change Modal -->
    <div v-if="showPasswordModal" class="modal-overlay" @click="closePasswordModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Ubah Password</h3>
          <button class="close-btn" @click="closePasswordModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="newPassword">Password Baru *</label>
            <input
              type="password"
              id="newPassword"
              v-model="passwordForm.newPassword"
              placeholder="Masukkan password baru"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label for="confirmPassword">Konfirmasi Password *</label>
            <input
              type="password"
              id="confirmPassword"
              v-model="passwordForm.confirmPassword"
              placeholder="Konfirmasi password baru"
              class="form-input"
            />
          </div>

          <div v-if="passwordError" class="error-message">
            {{ passwordError }}
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closePasswordModal">
            Batal
          </button>
          <button 
            class="btn-confirm" 
            @click="confirmPasswordChange"
            :disabled="!isPasswordFormValid || passwordLoading"
          >
            <span v-if="passwordLoading">Menyimpan...</span>
            <span v-else>Simpan Password</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Employee Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="closeEditModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Edit Data Karyawan</h3>
          <button class="close-btn" @click="closeEditModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label for="editNip">NIP *</label>
              <input
                type="text"
                id="editNip"
                v-model="editForm.nip"
                placeholder="Masukkan NIP"
                class="form-input"
                :disabled="true"
              />
            </div>
            
            <div class="form-group">
              <label for="editUsername">Username *</label>
              <input
                type="text"
                id="editUsername"
                v-model="editForm.username"
                placeholder="Masukkan username"
                class="form-input"
                :disabled="true"
              />
            </div>
          </div>

          <div class="form-group">
            <label for="editFullName">Nama Lengkap *</label>
            <input
              type="text"
              id="editFullName"
              v-model="editForm.full_name"
              placeholder="Masukkan nama lengkap"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label for="editEmail">Email *</label>
            <input
              type="email"
              id="editEmail"
              v-model="editForm.email"
              placeholder="Masukkan email"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label for="editPhone">Nomor Telepon</label>
            <input
              type="text"
              id="editPhone"
              v-model="editForm.no_tlp"
              placeholder="Masukkan nomor telepon"
              class="form-input"
            />
          </div>

          <div v-if="editError" class="error-message">
            {{ editError }}
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeEditModal">
            Batal
          </button>
          <button 
            class="btn-confirm" 
            @click="confirmEditEmployee"
            :disabled="!isEditFormValid || editLoading"
          >
            <span v-if="editLoading">Menyimpan...</span>
            <span v-else>Simpan Perubahan</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <h3>Konfirmasi Hapus Karyawan</h3>
          <button class="close-btn" @click="closeDeleteModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="delete-warning">
            <div class="warning-icon">
              <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
            </div>
            <div class="warning-content">
              <h4>Apakah Anda yakin ingin menghapus karyawan ini?</h4>
              <p>Tindakan ini tidak dapat dibatalkan. Semua data karyawan <strong>{{ employeeToDelete?.name }}</strong> akan dihapus secara permanen.</p>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeDeleteModal">
            Batal
          </button>
          <button 
            class="btn-delete" 
            @click="confirmDeleteEmployee"
            :disabled="deleteLoading"
          >
            <span v-if="deleteLoading">Menghapus...</span>
            <span v-else>Ya, Hapus Karyawan</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api.js'

export default {
  name: 'KelolaKaryawan',
  data() {
    return {
      filters: { date: '', status: '', search: '' },
      employees: [],
      selectedEmployees: [],
      selectAll: false,
      currentPage: 1,
      itemsPerPage: 10,
      loading: false,
      
      // Data untuk modal tambah karyawan
      showAddModal: false,
      addLoading: false,
      addForm: {
        username: '',
        full_name: '',
        email: '',
        no_tlp: '',
        password: '',
        confirmPassword: ''
      },
      addErrors: {},
      addError: '',

      // Data untuk modal sukses
      showSuccessModal: false,
      showEditSuccessModal: false,
      showDeleteSuccessModal: false,
      
      // Data untuk modal password
      showPasswordModal: false,
      selectedEmployeeId: null,
      passwordLoading: false,
      passwordForm: {
        newPassword: '',
        confirmPassword: ''
      },
      passwordError: '',

      // Data untuk modal edit
      showEditModal: false,
      editLoading: false,
      editForm: {
        id: null,
        nip: '',
        username: '',
        full_name: '',
        email: '',
        no_tlp: ''
      },
      editError: '',

      // Data untuk modal hapus
      showDeleteModal: false,
      deleteLoading: false,
      employeeToDelete: null
    }
  },

  computed: {
    filteredEmployees() {
      let filtered = [...this.employees]
      if (this.filters.status)
        filtered = filtered.filter(emp => emp.status === this.filters.status)
      if (this.filters.search) {
        const term = this.filters.search.toLowerCase()
        filtered = filtered.filter(
          emp =>
            emp.name.toLowerCase().includes(term) ||
            emp.nip.toLowerCase().includes(term)
        )
      }
      return filtered
    },
    paginatedEmployees() {
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.filteredEmployees.slice(start, end)
    },
    totalPages() {
      return Math.ceil(this.filteredEmployees.length / this.itemsPerPage)
    },
    visiblePages() {
      const pages = []
      const maxVisible = 5
      let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2))
      let endPage = Math.min(this.totalPages, startPage + maxVisible - 1)
      if (endPage - startPage < maxVisible - 1)
        startPage = Math.max(1, endPage - maxVisible + 1)
      for (let i = startPage; i <= endPage; i++) pages.push(i)
      return pages
    },
    isPasswordFormValid() {
      return this.passwordForm.newPassword && 
             this.passwordForm.confirmPassword && 
             this.passwordForm.newPassword === this.passwordForm.confirmPassword &&
             this.passwordForm.newPassword.length >= 6
    },
    isEditFormValid() {
      return this.editForm.nip && 
             this.editForm.username && 
             this.editForm.full_name && 
             this.editForm.email
    },
    isAddFormValid() {
      return this.addForm.username && 
             this.addForm.full_name && 
             this.addForm.email &&
             this.addForm.password &&
             this.addForm.confirmPassword &&
             this.addForm.password === this.addForm.confirmPassword
    }
  },

  methods: {
    // ✅ Ambil semua data karyawan dari Flask
    async fetchEmployees() {
      this.loading = true
      try {
        const response = await api.get('/admin/kelola-karyawan/employees')
        this.employees = response.data || []
      } catch (error) {
        console.error('Gagal memuat data:', error)
      } finally {
        this.loading = false
      }
    },

    // ✅ Buka modal tambah karyawan
    openAddModal() {
      this.showAddModal = true
      this.addLoading = false
      this.addForm = {
        username: '',
        full_name: '',
        email: '',
        no_tlp: '',
        password: '',
        confirmPassword: ''
      }
      this.addErrors = {}
      this.addError = ''
    },

    // ✅ Tutup modal tambah
    closeAddModal() {
      this.showAddModal = false
      this.addForm = {
        username: '',
        full_name: '',
        email: '',
        no_tlp: '',
        password: '',
        confirmPassword: ''
      }
      this.addErrors = {}
      this.addError = ''
      this.addLoading = false
    },

    // ✅ Tutup modal sukses tambah
    closeSuccessModal() {
      this.showSuccessModal = false
    },

    // ✅ Tutup modal sukses edit
    closeEditSuccessModal() {
      this.showEditSuccessModal = false
    },

    // ✅ Tutup modal sukses hapus
    closeDeleteSuccessModal() {
      this.showDeleteSuccessModal = false
    },

    // ✅ Validasi form tambah karyawan
    validateAddForm() {
      this.addErrors = {}
      this.addError = ''
      
      let isValid = true

      // Validasi Username
      if (!this.addForm.username.trim()) {
        this.addErrors.username = 'Username harus diisi'
        isValid = false
      }

      // Validasi Nama Lengkap
      if (!this.addForm.full_name.trim()) {
        this.addErrors.full_name = 'Nama lengkap harus diisi'
        isValid = false
      }

      // Validasi Email
      if (!this.addForm.email.trim()) {
        this.addErrors.email = 'Email harus diisi'
        isValid = false
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(this.addForm.email)) {
          this.addErrors.email = 'Format email tidak valid'
          isValid = false
        }
      }

      // Validasi Password
      if (!this.addForm.password) {
        this.addErrors.password = 'Password harus diisi'
        isValid = false
      } else if (this.addForm.password.length < 6) {
        this.addErrors.password = 'Password minimal 6 karakter'
        isValid = false
      }

      // Validasi Konfirmasi Password
      if (!this.addForm.confirmPassword) {
        this.addErrors.confirmPassword = 'Konfirmasi password harus diisi'
        isValid = false
      } else if (this.addForm.password !== this.addForm.confirmPassword) {
        this.addErrors.confirmPassword = 'Password dan konfirmasi password tidak sama'
        isValid = false
      }

      return isValid
    },

    // ✅ Konfirmasi dan kirim data karyawan baru
    async confirmAddEmployee() {
      if (!this.validateAddForm()) {
        return
      }
      
      this.addLoading = true
      
      try {
        await api.post('/admin/kelola-karyawan/employees', {
          username: this.addForm.username,
          full_name: this.addForm.full_name,
          email: this.addForm.email,
          no_tlp: this.addForm.no_tlp,
          password: this.addForm.password
        })
        
        // Tutup modal tambah dan buka modal sukses
        this.closeAddModal()
        this.showSuccessModal = true
        
        // Refresh data karyawan
        this.fetchEmployees()
      } catch (error) {
        console.error('Gagal menambah karyawan:', error)
        if (error.response && error.response.data) {
          this.addError = error.response.data.message || 'Gagal menambah karyawan. Silakan coba lagi.'
        } else {
          this.addError = 'Gagal menambah karyawan. Silakan coba lagi.'
        }
      } finally {
        this.addLoading = false
      }
    },

    // ✅ Buka modal edit karyawan
    editEmployeePrompt(employee) {
      this.editForm = {
        id: employee.id,
        nip: employee.nip || '',
        username: employee.username || '',
        full_name: employee.name || employee.full_name || '',
        email: employee.email || '',
        no_tlp: employee.no_tlp || ''
      }
      this.editError = ''
      this.editLoading = false
      this.showEditModal = true
    },

    // ✅ Tutup modal edit
    closeEditModal() {
      this.showEditModal = false
      this.editForm = {
        id: null,
        nip: '',
        username: '',
        full_name: '',
        email: '',
        no_tlp: ''
      }
      this.editError = ''
      this.editLoading = false
    },

    // ✅ Validasi form edit
    validateEditForm() {
      this.editError = ''
      
      if (!this.editForm.full_name.trim()) {
        this.editError = 'Nama lengkap harus diisi'
        return false
      }
      
      if (!this.editForm.email.trim()) {
        this.editError = 'Email harus diisi'
        return false
      }
      
      // Validasi format email sederhana
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(this.editForm.email)) {
        this.editError = 'Format email tidak valid'
        return false
      }
      
      return true
    },

    // ✅ Konfirmasi dan kirim perubahan data karyawan
    async confirmEditEmployee() {
      if (!this.validateEditForm()) {
        return
      }
      
      this.editLoading = true
      
      try {
        await api.put(`/admin/kelola-karyawan/employees/${this.editForm.id}`, {
          full_name: this.editForm.full_name,
          email: this.editForm.email,
          no_tlp: this.editForm.no_tlp
        })
        
        // Tutup modal edit dan buka modal sukses
        this.closeEditModal()
        this.showEditSuccessModal = true
        
        // Refresh data karyawan
        this.fetchEmployees()
      } catch (error) {
        console.error('Gagal update karyawan:', error)
        this.editError = 'Gagal memperbarui data karyawan. Silakan coba lagi.'
      } finally {
        this.editLoading = false
      }
    },

    // ✅ Buka modal ganti password
    changePasswordPrompt(employee) {
      this.selectedEmployeeId = employee.id
      this.passwordForm.newPassword = ''
      this.passwordForm.confirmPassword = ''
      this.passwordError = ''
      this.passwordLoading = false
      this.showPasswordModal = true
    },

    // ✅ Tutup modal password
    closePasswordModal() {
      this.showPasswordModal = false
      this.selectedEmployeeId = null
      this.passwordForm.newPassword = ''
      this.passwordForm.confirmPassword = ''
      this.passwordError = ''
      this.passwordLoading = false
    },

    // ✅ Validasi form password
    validatePasswordForm() {
      this.passwordError = ''
      
      if (!this.passwordForm.newPassword) {
        this.passwordError = 'Password baru harus diisi'
        return false
      }
      
      if (this.passwordForm.newPassword.length < 6) {
        this.passwordError = 'Password minimal 6 karakter'
        return false
      }
      
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        this.passwordError = 'Password dan konfirmasi password tidak sama'
        return false
      }
      
      return true
    },

    // ✅ Konfirmasi dan kirim perubahan password
    async confirmPasswordChange() {
      if (!this.validatePasswordForm()) {
        return
      }
      
      this.passwordLoading = true
      
      try {
        await api.patch(`/admin/kelola-karyawan/employees/${this.selectedEmployeeId}/password`, {
          new_password: this.passwordForm.newPassword
        })
        
        alert('Password berhasil diubah!')
        this.closePasswordModal()
      } catch (error) {
        console.error('Gagal ubah password:', error)
        this.passwordError = 'Gagal mengubah password. Silakan coba lagi.'
      } finally {
        this.passwordLoading = false
      }
    },

    // ✅ Buka modal konfirmasi hapus
    openDeleteModal(employee) {
      this.employeeToDelete = employee
      this.showDeleteModal = true
      this.deleteLoading = false
    },

    // ✅ Tutup modal hapus
    closeDeleteModal() {
      this.showDeleteModal = false
      this.employeeToDelete = null
      this.deleteLoading = false
    },

    // ✅ Konfirmasi dan hapus karyawan
    async confirmDeleteEmployee() {
      if (!this.employeeToDelete) return
      
      this.deleteLoading = true
      
      try {
        await api.delete(`/admin/kelola-karyawan/employees/${this.employeeToDelete.id}`)
        this.employees = this.employees.filter(emp => emp.id !== this.employeeToDelete.id)
        
        // Tutup modal hapus dan buka modal sukses
        this.closeDeleteModal()
        this.showDeleteSuccessModal = true
      } catch (error) {
        console.error('Gagal menghapus:', error)
        alert('Gagal menghapus karyawan!')
      } finally {
        this.deleteLoading = false
      }
    },

    exportData() {
      console.log('Export data ke Excel / CSV')
    },

    toggleSelectAll() {
      if (this.selectAll)
        this.selectedEmployees = this.paginatedEmployees.map(emp => emp.id)
      else this.selectedEmployees = []
    },

    applyFilters() {
      this.currentPage = 1
    },

    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) this.currentPage = page
    }
  },

  mounted() {
    this.fetchEmployees()
  }
}
</script>

<style scoped>
.kelola-karyawan {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Header Styles */
.header-section {
  margin-bottom: 30px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* Filter Card */
.filter-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.filter-row {
  display: flex;
  align-items: end;
  gap: 20px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.date-input-wrapper {
  position: relative;
}

.date-input {
  padding: 10px 40px 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  min-width: 140px;
}

.calendar-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
}

.status-select,
.search-type-select {
  padding: 10px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  min-width: 140px;
  background: white;
}

.filter-btn {
  background: #ffc107;
  color: #333;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  height: fit-content;
  transition: background-color 0.2s;
}

.filter-btn:hover {
  background: #ffb300;
}

/* Table Card */
.table-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.btn-add {
  background: #4caf50;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-add:hover {
  background: #45a049;
}

.btn-export {
  background: #9c27b0;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-export:hover {
  background: #8e24aa;
}

/* Table Styles */
.table-header,
.table-row {
  display: grid;
  grid-template-columns: 60px minmax(200px, 1fr) minmax(160px, 180px) minmax(160px, 180px) 120px 140px;
  gap: 16px;
  padding: 16px 24px;
  align-items: center;
}

.table-header {
  background: #fafafa;
  font-weight: 600;
  color: #666;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
}

.table-row {
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.table-row:hover {
  background: #fafafa;
}

.table-column {
  display: flex;
  align-items: center;
}

.checkbox-col {
  justify-content: center;
}

.employee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.employee-photo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.employee-details {
  display: flex;
  flex-direction: column;
}

.employee-name {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.employee-email {
  color: #666;
  font-size: 12px;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-transform: lowercase;
}

.status-badge.aktif {
  background: #e8f5e8;
  color: #4caf50;
}

.status-badge.menunggu {
  background: #fff3e0;
  color: #ff9800;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.edit-btn {
  background: #e3f2fd;
  color: #1976d2;
}

.edit-btn:hover {
  background: #bbdefb;
}

.key-btn {
  background: #fff3e0;
  color: #f57c00;
}

.key-btn:hover {
  background: #ffe0b2;
}

.delete-btn {
  background: #ffebee;
  color: #d32f2f;
}

.delete-btn:hover {
  background: #ffcdd2;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
}

.page-btn {
  width: 36px;
  height: 36px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  border-color: #1976d2;
  color: #1976d2;
}

.page-btn.active {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
}

.page-btn:disabled {
  background: #f5f5f5;
  color: #ccc;
  cursor: not-allowed;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  animation: modalAppear 0.3s ease-out;
}

.add-modal {
  max-width: 480px;
}

.delete-modal {
  max-width: 500px;
}

.success-modal {
  max-width: 400px;
}

@keyframes modalAppear {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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

/* Success Modal Styles */
.success-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
}

.success-icon {
  font-size: 48px;
  color: #4caf50;
}

.success-message h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.success-message p {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

/* Delete Warning Styles */
.delete-warning {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.warning-icon {
  font-size: 24px;
  color: #f44336;
  flex-shrink: 0;
  margin-top: 4px;
}

.warning-content h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.warning-content p {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

/* Form Layout Styles */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.form-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #1976d2;
}

.form-input:disabled {
  background-color: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

.form-input.error {
  border-color: #d32f2f;
}

.error-message {
  color: #d32f2f;
  font-size: 14px;
  margin-top: 8px;
  padding: 8px 12px;
  background: #ffebee;
  border-radius: 6px;
  border: 1px solid #ffcdd2;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
}

.btn-cancel {
  padding: 10px 20px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  color: #666;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #f5f5f5;
  border-color: #ccc;
}

.btn-confirm {
  padding: 10px 20px;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  min-width: 120px;
}

.btn-confirm:hover:not(:disabled) {
  background: #1565c0;
}

.btn-confirm:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-delete {
  padding: 10px 20px;
  background: #d32f2f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  min-width: 140px;
}

.btn-delete:hover:not(:disabled) {
  background: #c62828;
}

.btn-delete:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 50px 2fr 1fr 1fr 1fr 1fr;
    gap: 8px;
    padding: 12px 16px;
  }
  
  .section-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .action-buttons {
    justify-content: center;
  }

  .modal-content {
    margin: 20px;
    max-width: none;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .btn-cancel,
  .btn-confirm,
  .btn-delete {
    width: 100%;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .delete-warning {
    flex-direction: column;
    text-align: center;
  }

  .warning-icon {
    align-self: center;
  }
}
</style>