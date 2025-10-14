<template>
  <div class="main-layout">
    <!-- Main Content Area -->
    <div class="main-content">
      <div class="content-header">
        <div class="header-left">
          <h1 class="page-title">Manage Attendance</h1>
          <p class="page-subtitle">Monitor and manage employee attendance records</p>
        </div>
      </div>

      <div class="content-body">
        <!-- Filter Section -->
        <div class="filter-section">
          <div class="filter-row">
            <div class="filter-group">
              <label>Tanggal</label>
              <div class="date-input-wrapper">
                <input 
                  type="date" 
                  v-model="filterDate" 
                  class="filter-input date-input"
                >
              </div>
            </div>
            
            <div class="filter-group">
              <label>Status</label>
              <select v-model="statusFilter" class="filter-input select-input">
                <option value="">Semua</option>
                <option value="hadir">Hadir</option>
                <option value="telat">Telat</option>
                <option value="cuti">Cuti</option>
                <option value="tidak hadir">Tidak Hadir</option>
              </select>
            </div>
            
            <div class="filter-group">
              <label>Cari Karyawan</label>
              <input 
                v-model="searchQuery" 
                type="text" 
                placeholder="Cari karyawan..."
                class="filter-input"
              >
            </div>
            
            <div class="filter-actions">
              <button @click="applyFilter" class="filter-btn">
                <i class="fas fa-search"></i>
                Filter
              </button>
              <button @click="exportData" class="export-btn">
                <i class="fas fa-download"></i>
                Export CSV
              </button>
            </div>
          </div>
        </div>

        <!-- Data Table Section -->
        <div class="table-section">
          <div class="table-header">
            <h3 class="table-title">Catatan Kehadiran</h3>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Memuat data kehadiran...</p>
          </div>

          <!-- Data Table -->
          <div v-else class="table-container">
            <table class="attendance-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nama</th>
                  <th>NIP</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Metode</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(karyawan, index) in paginatedKaryawan" :key="karyawan.id">
                  <td class="number-cell">{{ index + 1 + (currentPage - 1) * itemsPerPage }}</td>
                  <td>
                    <div class="employee-cell">
                      <div class="employee-avatar">
                        <img :src="karyawan.foto || 'https://via.placeholder.com/40'" :alt="karyawan.nama">
                      </div>
                      <div class="employee-info">
                        <span class="employee-name">{{ karyawan.nama }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="nip-cell">{{ karyawan.nip }}</td>
                  <td class="time-cell">{{ karyawan.checkIn }}</td>
                  <td class="time-cell">{{ karyawan.checkOut }}</td>
                  <td>
                    <span :class="'status-badge status-' + getStatusClass(karyawan.status)">
                      {{ getStatusText(karyawan.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="method-cell">
                      <div class="method-icon" :class="getMethodClass(karyawan.method)">
                        <i :class="getMethodIcon(karyawan.method)"></i>
                      </div>
                      <span class="method-text">{{ getMethodText(karyawan.method) }}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Empty State -->
            <div v-if="filteredKaryawan.length === 0" class="empty-state">
              <div class="empty-icon">
                <i class="fas fa-calendar-times"></i>
              </div>
              <h3>Tidak ada data kehadiran</h3>
              <p>{{ searchQuery ? 'Tidak ada data yang sesuai dengan filter' : 'Belum ada data kehadiran hari ini' }}</p>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="filteredKaryawan.length > 0" class="pagination">
            <div class="pagination-controls">
              <button 
                @click="prevPage" 
                :disabled="currentPage === 1"
                class="pagination-btn prev-btn"
              >
                <i class="fas fa-chevron-left"></i>
                Prev
              </button>
              
              <div class="page-info">
                <span>Halaman {{ currentPage }} / {{ totalPages }}</span>
              </div>
              
              <button 
                @click="nextPage" 
                :disabled="currentPage === totalPages"
                class="pagination-btn next-btn"
              >
                Next
                <i class="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'DataKaryawan',
  data() {
    return {
      karyawanList: [],
      searchQuery: '',
      statusFilter: '',
      filterDate: '',
      currentPage: 1,
      itemsPerPage: 10,
      loading: false,
    }
  },
  computed: {
    filteredKaryawan() {
      let filtered = this.karyawanList

      // Filter by search query
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filtered = filtered.filter(k => 
          k.nama.toLowerCase().includes(query) ||
          k.nip.toLowerCase().includes(query)
        )
      }

      // Filter by status
      if (this.statusFilter) {
        filtered = filtered.filter(k => k.status === this.statusFilter)
      }

      return filtered
    },

    paginatedKaryawan() {
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.filteredKaryawan.slice(start, end)
    },

    totalPages() {
      return Math.ceil(this.filteredKaryawan.length / this.itemsPerPage)
    }
  },
  watch: {
    searchQuery() {
      this.currentPage = 1
    },
    statusFilter() {
      this.currentPage = 1
    }
  },
  async mounted() {
    await this.loadKaryawan()
    this.setDefaultDate()
  },
  methods: {
    setDefaultDate() {
      const today = new Date()
      this.filterDate = today.toISOString().split('T')[0]
    },

    async loadKaryawan() {
      this.loading = true
      try {
        const token = localStorage.getItem('access_token')
        
        // Parameter sesuai dengan backend Flask
        const params = {
          tanggal: this.filterDate || undefined,
          status: this.statusFilter || undefined,
          search: this.searchQuery || undefined,
        }

        // Hapus undefined parameters
        Object.keys(params).forEach(key => {
          if (params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await axios.get('http://192.168.1.14:5000/attendance', {
          params,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        // Transform data dari backend ke format frontend
        this.karyawanList = response.data.map((item, index) => ({
          id: item.id || index,
          nama: item.name,
          nip: item.nip,
          checkIn: item.checkin,
          checkOut: item.checkout,
          status: item.status,
          method: item.metode,
          foto: 'https://via.placeholder.com/40' // Default photo
        }))

      } catch (error) {
        console.error('Error loading attendance data:', error)
        
        // Fallback ke mock data jika API error
        this.karyawanList = [
          {
            id: 1,
            nama: 'wanda',
            nip: 'emp764',
            checkIn: '08:45',
            checkOut: '17:30',
            status: 'hadir',
            method: 'auto',
            foto: 'https://via.placeholder.com/40'
          },
          {
            id: 2,
            nama: 'ilham kiyowo',
            nip: 'mp272',
            checkIn: '09:15',
            checkOut: '-',
            status: 'izin',
            method: 'manual',
            foto: 'https://via.placeholder.com/40'
          },
          {
            id: 3,
            nama: 'ifood trikiput',
            nip: 'mp272',
            checkIn: '-',
            checkOut: '-',
            status: 'cuti',
            method: 'N/A',
            foto: 'https://via.placeholder.com/40'
          },
          {
            id: 4,
            nama: 'mahmud cute',
            nip: 'mp272',
            checkIn: '08:30',
            checkOut: '18:45',
            status: 'tidak hadir',
            method: 'auto',
            foto: 'https://via.placeholder.com/40'
          }
        ]
      } finally {
        this.loading = false
      }
    },

    async applyFilter() {
      this.currentPage = 1
      await this.loadKaryawan()
    },

    async exportData() {
      try {
        const token = localStorage.getItem('access_token')
        
        // Parameter untuk export
        const params = {
          tanggal: this.filterDate || undefined,
          status: this.statusFilter || undefined,
          search: this.searchQuery || undefined,
        }

        // Hapus undefined parameters
        Object.keys(params).forEach(key => {
          if (params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await axios.get('http://192.168.1.14:5000/attendance/export', {
          params,
          responseType: 'blob',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        // Create download link
        const blob = new Blob([response.data], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `attendance_report_${new Date().toISOString().split('T')[0]}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

      } catch (error) {
        console.error('Error exporting data:', error)
        alert('Gagal mengekspor data. Silakan coba lagi.')
      }
    },

    getStatusClass(status) {
      const statusMap = {
        'hadir': 'present',
        'telat': 'permission',
        'izin': 'sick',
        'sakit': 'sick',
        'cuti': 'leave',
        'tidak hadir': 'absent'
      }
      return statusMap[status] || 'present'
    },

    getStatusText(status) {
      const statusMap = {
        'hadir': 'Hadir',
        'telat': 'Telat',
        'izin': 'Izin',
        'sakit': 'Sakit',
        'cuti': 'Cuti',
        'tidak hadir': 'Tidak Hadir'
      }
      return statusMap[status] || status
    },

    getMethodClass(method) {
      if (method === 'auto') return 'method-auto'
      if (method === 'manual') return 'method-manual'
      return 'method-na'
    },

    getMethodIcon(method) {
      if (method === 'auto') return 'fas fa-wifi'
      if (method === 'manual') return 'fas fa-hand-paper'
      return 'fas fa-minus'
    },

    getMethodText(method) {
      if (method === 'auto') return 'Auto'
      if (method === 'manual') return 'Manual'
      return method
    },

    nextPage() {
      if (this.currentPage < this.totalPages) this.currentPage++
    },
    
    prevPage() {
      if (this.currentPage > 1) this.currentPage--
    }
  }
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.main-layout {
  min-height: 100vh;
  background: #f8f9fa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Main Content Styles */
.main-content {
  display: flex;
  flex-direction: column;
}

.content-header {
  background: white;
  padding: 24px 30px;
  border-bottom: 1px solid #e1e5e9;
}

.header-left h1 {
  font-size: 24px;
  color: #1f2937;
  margin-bottom: 4px;
  font-weight: 600;
}

.page-subtitle {
  color: #6b7280;
  font-size: 14px;
}

.content-body {
  flex: 1;
  padding: 24px;
}

/* Filter Section */
.filter-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  border: 1px solid #e1e5e9;
}

.filter-row {
  display: flex;
  align-items: end;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

.filter-input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  height: 36px;
}

.filter-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.filter-actions {
  display: flex;
  align-items: end;
  gap: 8px;
}

.filter-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  transition: background-color 0.2s;
}

.filter-btn:hover {
  background: #2563eb;
}

.export-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  transition: background-color 0.2s;
}

.export-btn:hover {
  background: #059669;
}

/* Table Section */
.table-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  border: 1px solid #e1e5e9;
}

.table-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e1e5e9;
  background: #f8fafc;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.loading-state {
  text-align: center;
  padding: 40px 20px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.table-container {
  overflow-x: auto;
}

.attendance-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.attendance-table th {
  background: #f8fafc;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  font-size: 12px;
  text-transform: uppercase;
  border-bottom: 1px solid #e1e5e9;
}

.attendance-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  color: #374151;
}

.attendance-table tr:last-child td {
  border-bottom: none;
}

.number-cell {
  color: #6b7280;
  font-weight: 500;
}

.employee-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.employee-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.employee-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.employee-info {
  display: flex;
  flex-direction: column;
}

.employee-name {
  font-weight: 500;
  color: #1f2937;
  font-size: 14px;
}

.nip-cell {
  color: #6b7280;
  font-size: 13px;
}

.time-cell {
  color: #374151;
  font-size: 13px;
  font-weight: 500;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-present {
  background: #dcfce7;
  color: #166534;
}

.status-permission {
  background: #fef3c7;
  color: #92400e;
}

.status-sick {
  background: #ffe4e6;
  color: #be123c;
}

.status-leave {
  background: #dbeafe;
  color: #1e40af;
}

.status-absent {
  background: #fecaca;
  color: #991b1b;
}

.method-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.method-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
}

.method-auto {
  background: #ddd6fe;
  color: #5b21b6;
}

.method-manual {
  background: #bfdbfe;
  color: #1d4ed8;
}

.method-na {
  background: #e5e7eb;
  color: #374151;
}

.method-text {
  font-size: 12px;
  color: #374151;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
}

.empty-icon {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 12px;
}

.empty-state h3 {
  color: #374151;
  margin-bottom: 6px;
  font-weight: 500;
  font-size: 16px;
}

.empty-state p {
  font-size: 14px;
}

/* Pagination */
.pagination {
  padding: 16px 20px;
  border-top: 1px solid #e1e5e9;
  background: #f8fafc;
}

.pagination-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pagination-btn {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

/* Responsive Design */
@media (max-width: 768px) {
  .content-body {
    padding: 16px;
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .filter-group {
    min-width: auto;
  }

  .filter-actions {
    justify-content: stretch;
  }

  .filter-btn,
  .export-btn {
    flex: 1;
    justify-content: center;
  }

  .attendance-table th,
  .attendance-table td {
    padding: 8px 12px;
    font-size: 12px;
  }

  .employee-name {
    font-size: 13px;
  }

  .pagination-controls {
    flex-direction: column;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .content-header {
    padding: 20px 16px;
  }

  .header-left h1 {
    font-size: 20px;
  }

  .filter-section,
  .table-section {
    margin-bottom: 16px;
  }

  .table-header,
  .filter-section {
    padding: 16px;
  }
}
</style>