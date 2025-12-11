<template>
  <div class="leave-approval-container">
    <!-- Header -->
    <div class="header-section">
      <h1 class="page-title">Persetujuan Cuti</h1>
      <p class="page-description">Kelola dan tinjau pengajuan cuti karyawan</p>
    </div>

    <!-- Filter -->
    <div class="filter-section">
      <div class="filter-group">
        <label class="filter-label">Tanggal</label>
        <input type="date" v-model="filters.date" class="filter-input date-input" />
      </div>

      <div class="filter-group">
        <label class="filter-label">Status</label>
        <select v-model="filters.status" class="filter-select">
          <option value="">Semua</option>
          <option value="pending">Pending</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      <div class="filter-group">
        <label class="filter-label">Cari karyawan</label>
        <input v-model="filters.search" placeholder="Nama/NIP" class="filter-input" />
      </div>

      <button @click="applyFilters" class="filter-button">
  <i class="fa fa-filter" aria-hidden="true"></i>
  Filter
</button>
    </div>

    <!-- Table -->
    <div class="table-section">
      <div class="table-header">
        <h3 class="table-title">Daftar Pengajuan</h3>
        <div class="legend">
          <button @click="approveSelected" class="legend-item approved">✓ Setujui Semua</button>
          <button @click="rejectSelected" class="legend-item rejected">✗ Tolak Semua</button>
        </div>
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th><input type="checkbox" @change="selectAll" v-model="allSelected" /></th>
            <th>Karyawan</th>
            <th>Tipe Izin</th>
            <th>Durasi</th>
            <th>Alasan</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="leave in paginatedLeaveRequests" :key="leave.id">
            <td><input type="checkbox" v-model="selectedItems" :value="leave.id" /></td>
            <td class="employee-cell">
              <div class="employee-info">
                <img :src="leave.avatar || defaultAvatar" :alt="leave.name" class="employee-avatar" />
                <div>
                  <div class="employee-name">{{ leave.name }}</div>
                  <div class="employee-id">{{ leave.employeeId }}</div>
                </div>
              </div>
            </td>
            <td>{{ leave.leaveType }}</td>
            <td>
              <div>{{ leave.duration }}</div>
              <div class="duration-days">{{ leave.days }}</div>
            </td>
            <td class="reason-cell">{{ leave.reason }}</td>
            <td>
              <span :class="getStatusClass(leave.status)">
                {{ getStatusText(leave.status) }}
              </span>
            </td>
            <td class="action-cell">
              <button
                @click="approveLeave(leave.id)"
                class="action-btn approve-btn"
                :disabled="leave.status !== 'pending'"
              >✓</button>
              <button
                @click="rejectLeave(leave.id)"
                class="action-btn reject-btn"
                :disabled="leave.status !== 'pending'"
              >✗</button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        Memuat data...
      </div>

      <!-- Empty State -->
      <div v-if="!loading && paginatedLeaveRequests.length === 0" class="empty-state">
        Tidak ada data pengajuan cuti
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">
        <button @click="prevPage" :disabled="currentPage === 1" class="pagination-btn">&lt;</button>
        <span
          v-for="page in totalPages"
          :key="page"
          @click="goToPage(page)"
          :class="['pagination-number', { active: page === currentPage }]"
        >
          {{ page }}
        </span>
        <button @click="nextPage" :disabled="currentPage === totalPages" class="pagination-btn">&gt;</button>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api.js"

export default {
  name: "PersetujuanCuti",
  data() {
    return {
      apiBase: "/admin/pengajuan",
      token: localStorage.getItem("access_token") || "",
      defaultAvatar: "https://cdn-icons-png.flaticon.com/512/149/149071.png",

      currentPage: 1,
      itemsPerPage: 10,
      allSelected: false,
      selectedItems: [],
      filters: {
        date: "",
        status: "",
        search: ""
      },
      leaveRequests: [],
      loading: false
    }
  },
  computed: {
    filteredLeaveRequests() {
      let filtered = this.leaveRequests;
      
      // Filter by date
      if (this.filters.date) {
        filtered = filtered.filter(leave =>
          leave.startDate === this.filters.date || leave.endDate === this.filters.date
        );
      }
      
      // Filter by status
      if (this.filters.status) {
        filtered = filtered.filter(leave => leave.status === this.filters.status);
      }
      
      // Filter by search
      if (this.filters.search) {
        const searchLower = this.filters.search.toLowerCase();
        filtered = filtered.filter(leave =>
          (leave.name && leave.name.toLowerCase().includes(searchLower)) ||
          (leave.employeeId && leave.employeeId.toLowerCase().includes(searchLower))
        );
      }
      
      return filtered;
    },
    paginatedLeaveRequests() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      return this.filteredLeaveRequests.slice(start, start + this.itemsPerPage);
    },
    totalPages() {
      return Math.ceil(this.filteredLeaveRequests.length / this.itemsPerPage);
    }
  },
  watch: {
    selectedItems(newVal) {
      this.allSelected =
        newVal.length === this.paginatedLeaveRequests.length &&
        this.paginatedLeaveRequests.length > 0;
    },
    filters: {
      handler() {
        this.currentPage = 1;
      },
      deep: true
    }
  },
  methods: {
    async fetchData() {
      try {
        this.loading = true;
        const params = {};
        if (this.filters.date) params.tanggal = this.filters.date;
        if (this.filters.status) params.status = this.filters.status;
        if (this.filters.search) params.search = this.filters.search;

        const res = await api.get(`${this.apiBase}/`);
        this.leaveRequests = Array.isArray(res.data)
          ? res.data
          : res.data.items || [];
      } catch (err) {
        console.error("❌ Gagal memuat data:", err.response?.data || err.message);
        alert("Gagal memuat data pengajuan cuti");
      } finally {
        this.loading = false;
      }
    },
    async approveLeave(id) {
      try {
        await api.post(`${this.apiBase}/${id}/approve`);
        this.fetchData();
        alert("Pengajuan cuti berhasil disetujui");
      } catch (err) {
        console.error("❌ Gagal menyetujui:", err);
        alert("Gagal menyetujui pengajuan cuti");
      }
    },
    async rejectLeave(id) {
      try {
        await api.post(`${this.apiBase}/${id}/reject`);
        this.fetchData();
        alert("Pengajuan cuti berhasil ditolak");
      } catch (err) {
        console.error("❌ Gagal menolak:", err);
        alert("Gagal menolak pengajuan cuti");
      }
    },
    async approveSelected() {
      if (!this.selectedItems.length) {
        alert("Pilih setidaknya satu pengajuan untuk disetujui");
        return;
      }
      
      if (!confirm(`Setujui ${this.selectedItems.length} pengajuan cuti?`)) {
        return;
      }
      
      try {
        await api.post(`${this.apiBase}/approve_bulk`, { ids: this.selectedItems });
        this.selectedItems = [];
        this.allSelected = false;
        this.fetchData();
        alert("Pengajuan cuti berhasil disetujui");
      } catch (err) {
        console.error("❌ Gagal menyetujui massal:", err);
        alert("Gagal menyetujui pengajuan cuti");
      }
    },
    async rejectSelected() {
      if (!this.selectedItems.length) {
        alert("Pilih setidaknya satu pengajuan untuk ditolak");
        return;
      }
      
      if (!confirm(`Tolak ${this.selectedItems.length} pengajuan cuti?`)) {
        return;
      }
      
      try {
        await api.post(`${this.apiBase}/reject_bulk`, { ids: this.selectedItems });
        this.selectedItems = [];
        this.allSelected = false;
        this.fetchData();
        alert("Pengajuan cuti berhasil ditolak");
      } catch (err) {
        console.error("❌ Gagal menolak massal:", err);
        alert("Gagal menolak pengajuan cuti");
      }
    },
    applyFilters() {
      this.currentPage = 1;
      this.fetchData();
    },
    selectAll(event) {
      if (event.target.checked) {
        this.selectedItems = this.paginatedLeaveRequests.map(leave => leave.id);
      } else {
        this.selectedItems = [];
      }
    },
    getStatusClass(status) {
      return `status-badge status-${status}`;
    },
    getStatusText(status) {
      const statusMap = {
        pending: "Pending",
        approved: "Disetujui",
        rejected: "Ditolak"
      };
      return statusMap[status] || status;
    },
    prevPage() {
      if (this.currentPage > 1) this.currentPage--;
    },
    nextPage() {
      if (this.currentPage < this.totalPages) this.currentPage++;
    },
    goToPage(page) {
      this.currentPage = page;
    }
  },
  mounted() {
    this.fetchData();
  }
}
</script>

<style scoped>
.leave-approval-container {
  padding: 24px;
  background-color: #f8f9fa;
  min-height: 100vh;
}

/* Header Styles */
.header-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #2d3748;
  margin: 0 0 8px 0;
}

.page-description {
  color: #718096;
  font-size: 14px;
  margin: 0;
}

/* Filter Styles */
.filter-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 20px;
  align-items: end;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 12px;
  color: #4a5568;
  font-weight: 500;
}

.filter-input,
.filter-select {
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  min-width: 150px;
  background: white;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
}

.filter-button {
  background: #ffd700;
  color: #2d3748;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  height: fit-content;
}

.filter-button:hover {
  background: #ffc107;
}

/* Table Styles */
.table-section {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  padding: 16px 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
  margin: 0;
}

.legend {
  display: flex;
  gap: 16px;
}

.legend-item {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.legend-item.approved {
  background: #c6f6d5;
  color: #22543d;
}

.legend-item.rejected {
  background: #fed7d7;
  color: #c53030;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  background: #f7fafc;
  padding: 12px;
  text-align: left;
  font-weight: 500;
  font-size: 12px;
  color: #4a5568;
  border-bottom: 1px solid #e2e8f0;
}

.data-table td {
  padding: 16px 12px;
  border-bottom: 1px solid #f7fafc;
  font-size: 14px;
}

.employee-cell {
  min-width: 180px;
}

.employee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.employee-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e2e8f0;
}

.employee-name {
  font-weight: 500;
  color: #2d3748;
}

.employee-id {
  font-size: 12px;
  color: #718096;
}

.leave-type {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.leave-type.urgent-medical {
  background: #fbb6ce;
  color: #97266d;
}

.leave-type.annual-leave {
  background: #bee3f8;
  color: #2a69ac;
}

.leave-type.sick-leave {
  background: #faf089;
  color: #744210;
}

.duration-days {
  font-size: 12px;
  color: #718096;
}

.reason-cell {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-pending {
  background: #fed7aa;
  color: #c05621;
}

.status-approved {
  background: #c6f6d5;
  color: #22543d;
}

.status-rejected {
  background: #fed7d7;
  color: #c53030;
}

.action-cell {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.approve-btn {
  background: #48bb78;
  color: white;
}

.approve-btn:hover:not(:disabled) {
  background: #38a169;
}

.reject-btn {
  background: #f56565;
  color: white;
}

.reject-btn:hover:not(:disabled) {
  background: #e53e3e;
}

.view-btn {
  background: #4a5568;
  color: white;
}

.view-btn:hover {
  background: #2d3748;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Pagination Styles */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 20px;
}

.pagination-btn,
.pagination-number {
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.pagination-btn:hover:not(:disabled),
.pagination-number:hover {
  background: #f7fafc;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-number.active {
  background: #3182ce;
  color: white;
  border-color: #3182ce;
}

/* Responsive Design */
@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-input,
  .filter-select {
    min-width: auto;
  }
  
  .table-section {
    overflow-x: auto;
  }
  
  .data-table {
    min-width: 800px;
  }
}
</style>
