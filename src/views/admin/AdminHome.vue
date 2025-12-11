<template>
  <div class="admin-dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <h2>Dashboard Overview</h2>
      <p>Selamat datang! Hari ini produktif.</p>
    </div>

    <!-- Stats Cards -->
    <div v-if="!loading" class="stats-grid">
      <div class="stat-card green">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-content">
          <h3>{{ totalKaryawan }}</h3>
          <p>Total Karyawan</p>
        </div>
      </div>

      <div class="stat-card blue">
        <div class="stat-icon"><i class="fas fa-user-check"></i></div>
        <div class="stat-content">
          <h3>{{ hadirHariIni }}</h3>
          <p>Hadir Hari Ini</p>
        </div>
      </div>

      <div class="stat-card orange">
        <div class="stat-icon"><i class="fas fa-file-alt"></i></div>
        <div class="stat-content">
          <h3>{{ pengajuanMenunggu }}</h3>
          <p>Pengajuan Menunggu</p>
        </div>
      </div>

      <div class="stat-card purple">
        <div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div class="stat-content">
          <h3>{{ jamKerjaRataRata }}</h3>
          <p>Jam Kerja Rata-rata</p>
        </div>
      </div>
    </div>

    <div v-else class="loading-state">
      <i class="fas fa-spinner fa-spin"></i> Memuat data...
    </div>

    <!-- Chart -->
    <div class="chart-section">
      <div class="chart-card">
        <div class="chart-header">
          <h3>Grafik Kehadiran</h3>
          <div class="chart-controls">
            <select v-model="chartPeriod" @change="updateChart">
              <option value="minggu-ini">Minggu Ini</option>
              <option value="bulan-lalu">Bulan Lalu</option>
            </select>
          </div>
        </div>
        <div class="chart-container">
          <canvas id="attendanceChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Recent Activities -->
    <div class="activities-section">
      <div class="activities-card">
        <div class="activities-header">
          <h3>Menunggu Persetujuan</h3>
          <span class="pending-count">{{ recentActivities.length }} menunggu</span>
        </div>

        <div v-if="recentActivities.length > 0" class="activity-list">
          <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
            <div class="activity-avatar">
              <img :src="activity.avatar" :alt="activity.name" />
            </div>
            <div class="activity-content">
              <p class="activity-name">{{ activity.name }}</p>
              <p class="activity-action">{{ activity.action }}</p>
              <span class="activity-time">{{ activity.time }}</span>
            </div>
            <div class="activity-actions">
              <button @click="approveRequest(activity.id)" class="btn-approve">Setujui</button>
              <button @click="rejectRequest(activity.id)" class="btn-reject">Tolak</button>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon"><i class="fas fa-check-circle"></i></div>
          <p>Semua pengajuan telah diproses!</p>
        </div>
      </div>
    </div>

    <!-- Upcoming Events -->
    <div class="events-section">
      <div class="events-card">
        <div class="events-header">
          <h3>Event yang Akan Datang</h3>
          <button @click="showAddEventModal = true" class="btn-add-event">
            <i class="fas fa-plus"></i> Tambah Event
          </button>
        </div>

        <div v-if="upcomingEvents.length > 0" class="events-list">
          <div v-for="event in sortedUpcomingEvents" :key="event.id" class="event-item">
            <div class="event-date">
              <div class="event-day">{{ formatDay(event.date) }}</div>
              <div class="event-month">{{ formatMonth(event.date) }}</div>
            </div>
            <div class="event-content">
              <p class="event-title">{{ event.title }}</p>
              <span class="event-time">{{ formatTime(event.date) }}</span>
            </div>
            <button @click="deleteEvent(event.id)" class="btn-delete-event" title="Hapus Event">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon"><i class="fas fa-calendar-plus"></i></div>
          <p>Belum ada event yang dijadwalkan</p>
        </div>
      </div>
    </div>

    <!-- Add Event Modal -->
    <div v-if="showAddEventModal" class="modal-overlay" @click="showAddEventModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Tambah Event Baru</h3>
          <button @click="showAddEventModal = false" class="btn-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="addNewEvent">
            <div class="form-group">
              <label for="eventTitle">Nama Event</label>
              <input
                type="text"
                id="eventTitle"
                v-model="newEvent.title"
                placeholder="Masukkan nama event"
                required
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label for="eventDate">Tanggal Event</label>
              <input
                type="date"
                id="eventDate"
                v-model="newEvent.date"
                required
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label for="eventTime">Waktu Event</label>
              <input
                type="time"
                id="eventTime"
                v-model="newEvent.time"
                required
                class="form-input"
              />
            </div>
            <div class="modal-actions">
              <button type="button" @click="showAddEventModal = false" class="btn-cancel">
                Batal
              </button>
              <button type="submit" class="btn-save">
                Simpan Event
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api.js";
import { Chart } from "chart.js/auto";

export default {
  name: "AdminHome",
  data() {
    return {
      totalKaryawan: 0,
      hadirHariIni: 0,
      pengajuanMenunggu: 0,
      jamKerjaRataRata: "0h",
      chartPeriod: "minggu-ini",
      recentActivities: [],
      upcomingEvents: [],
      chart: null,
      loading: false,
      showAddEventModal: false,
      newEvent: {
        title: "",
        date: "",
        time: ""
      },
      chartData: {
        labels: [],
        datasets: []
      }
    };
  },
  computed: {
    sortedUpcomingEvents() {
      return this.upcomingEvents.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    }
  },
  async mounted() {
    await this.loadDashboardData();
    this.loadUpcomingEvents();
  },
  beforeUnmount() {
    this.destroyChart();
  },
  methods: {
    async loadDashboardData() {
      this.loading = true;
      try {
        const response = await api.get("/admin/dashboard-stats");
        const data = response.data || {};

        this.totalKaryawan = data.totalKaryawan || 0;
        this.hadirHariIni = data.hadirHariIni || 0;
        this.pengajuanMenunggu = data.pengajuanMenunggu || 0;
        this.jamKerjaRataRata = data.jamKerjaRataRata || "0h";
        this.recentActivities = data.recentActivities || [];

        // Tunggu lebih lama untuk memastikan DOM siap
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (data.chartData) {
          this.initChartWithData(data.chartData.labels, data.chartData.data);
        } else {
          this.initChartWithMockData();
        }
      } catch (error) {
        console.warn("Gagal memuat data dashboard:", error);
        this.useMockData();
        
        await new Promise(resolve => setTimeout(resolve, 300));
        this.initChartWithMockData();
      } finally {
        this.loading = false;
      }
    },

    async loadUpcomingEvents() {
      try {
        const response = await api.get("/admin/events");
        this.upcomingEvents = response.data || [];
      } catch (error) {
        console.error("Gagal memuat event:", error);
      }
    },

    saveEventsToLocalStorage() {
      localStorage.setItem('upcomingEvents', JSON.stringify(this.upcomingEvents));
    },

    useMockData() {
      this.totalKaryawan = 150;
      this.hadirHariIni = 120;
      this.pengajuanMenunggu = 8;
      this.jamKerjaRataRata = "7.5h";
      this.recentActivities = [
        {
          id: 1,
          name: "John Doe",
          action: "Pengajuan cuti",
          time: "2 jam lalu",
          avatar: "/images/avatar1.jpg",
        },
        {
          id: 2,
          name: "Jane Smith",
          action: "Pengajuan lembur",
          time: "1 jam lalu",
          avatar: "/images/avatar2.jpg",
        },
      ];
    },

    initChartWithData(labels, data) {
      // Destroy chart sebelumnya dengan cara yang aman
      this.safeDestroyChart();
      
      // Beri timeout untuk memastikan DOM benar-benar ready
      setTimeout(() => {
        try {
          const canvas = document.getElementById("attendanceChart");
          
          if (!canvas) {
            console.warn("Canvas element not found");
            return;
          }

          // Cek apakah canvas sudah di-mount ke DOM
          if (!canvas.isConnected) {
            console.warn("Canvas is not connected to DOM");
            return;
          }

          const ctx = canvas.getContext("2d");
          
          if (!ctx) {
            console.warn("Could not get 2D context");
            return;
          }

          // Buat chart dengan konfigurasi yang sangat sederhana
          this.chart = new Chart(ctx, {
            type: "line",
            data: {
              labels: labels || ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
              datasets: [
                {
                  label: "Kehadiran Harian",
                  data: data || [120, 140, 160, 110, 100, 70, 50],
                  borderColor: "#4F46E5",
                  backgroundColor: "rgba(99,102,241,0.1)",
                  fill: true,
                  tension: 0.3,
                  pointRadius: 4,
                  pointBackgroundColor: "#4F46E5",
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              animation: {
                duration: 0 // Nonaktifkan animasi sepenuhnya
              },
              plugins: {
                tooltip: {
                  enabled: true,
                  mode: "index",
                  intersect: false,
                },
                legend: {
                  display: false, // Sederhanakan dengan hide legend
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    stepSize: 1
                  },
                },
                x: {
                  grid: {
                    display: false
                  }
                }
              },
              // Minimal events
              events: ['mousemove', 'mouseout'],
              hover: {
                mode: 'index',
                intersect: false
              }
            }
          });
          
          console.log("Chart created successfully");
        } catch (error) {
          console.error("Error creating chart:", error);
        }
      }, 100);
    },

    initChartWithMockData() {
      const labels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
      const data = this.chartPeriod === "minggu-ini" 
        ? [180, 165, 175, 160, 145, 90, 40]
        : [120, 140, 160, 110, 100, 70, 50];
      
      this.initChartWithData(labels, data);
    },

    updateChart() {
      // Jika chart belum ada, buat baru
      if (!this.chart) {
        this.initChartWithMockData();
        return;
      }

      const newData = this.chartPeriod === "minggu-ini" 
        ? [180, 165, 175, 160, 145, 90, 40]
        : [120, 140, 160, 110, 100, 70, 50];

      // Update data dan refresh chart
      this.chart.data.datasets[0].data = newData;
      
      try {
        this.chart.update('none');
      } catch (error) {
        console.warn("Error updating chart, recreating...", error);
        this.safeDestroyChart();
        this.initChartWithMockData();
      }
    },

    safeDestroyChart() {
      if (this.chart) {
        try {
          // Hentikan semua animasi
          if (typeof this.chart.stop === 'function') {
            this.chart.stop();
          }
          
          // Destroy chart
          if (typeof this.chart.destroy === 'function') {
            this.chart.destroy();
          }
        } catch (error) {
          console.warn("Error during chart destruction:", error);
        }
        
        // Selalu set ke null
        this.chart = null;
      }
    },

    destroyChart() {
      this.safeDestroyChart();
    },

    async approveRequest(id) {
      try {
        await api.post(`/admin/requests/${id}/approve`);
        this.recentActivities = this.recentActivities.filter((a) => a.id !== id);
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1);
      } catch (error) {
        console.error("Error approving request:", error);
      }
    },

    async rejectRequest(id) {
      try {
        await api.post(`/admin/requests/${id}/reject`);
        this.recentActivities = this.recentActivities.filter((a) => a.id !== id);
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1);
      } catch (error) {
        console.error("Error rejecting request:", error);
      }
    },

    async addNewEvent() {
      if (!this.newEvent.title || !this.newEvent.date || !this.newEvent.time) {
        alert("Harap isi semua field!");
        return;
      }

      try {
        await api.post("/admin/events", {
          title: this.newEvent.title,
          date: this.newEvent.date,
          time: this.newEvent.time
        });

        await this.loadUpcomingEvents(); // refresh data
        this.newEvent = { title: "", date: "", time: "" };
        this.showAddEventModal = false;
      } catch (error) {
        console.error("Gagal menambahkan event:", error);
      }
    },

    async deleteEvent(eventId) {
      if (!confirm("Apakah Anda yakin ingin menghapus event ini?")) return;

      try {
        await api.delete(`/admin/events/${eventId}`);
        await this.loadUpcomingEvents(); // refresh data
      } catch (error) {
        console.error("Gagal menghapus event:", error);
      }
    },

    formatDay(dateString) {
      const date = new Date(dateString);
      return date.getDate();
    },

    formatMonth(dateString) {
      const date = new Date(dateString);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return months[date.getMonth()];
    },

    formatTime(dateString) {
      const date = new Date(dateString);
      return date.toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    }
  }
};
</script>

<style scoped>
.admin-dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h2 {
  font-size: 28px;
  color: #2c3e50;
  margin-bottom: 5px;
  font-weight: 600;
}

.dashboard-header p {
  color: #7f8c8d;
  font-size: 16px;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  padding: 25px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 24px;
  color: white;
}

.stat-card.green .stat-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card.blue .stat-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-card.orange .stat-icon {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-card.purple .stat-icon {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.stat-content h3 {
  font-size: 32px;
  font-weight: bold;
  margin: 0;
  color: #2c3e50;
}

.stat-content p {
  color: #7f8c8d;
  margin: 5px 0 0 0;
  font-size: 14px;
}

.chart-section,
.activities-section,
.events-section {
  margin-bottom: 30px;
}

.chart-card,
.activities-card,
.events-card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.chart-header,
.activities-header,
.events-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pending-count {
  background: #f39c12;
  color: white;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
}

.btn-add-event {
  background: #4F46E5;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-add-event:hover {
  background: #4338CA;
}

.chart-container {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-list,
.events-list {
  max-height: 400px;
  overflow-y: auto;
}

.activity-item,
.event-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.activity-item:last-child,
.event-item:last-child {
  border-bottom: none;
}

.activity-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.activity-content {
  flex: 1;
  margin-left: 15px;
}

.activity-name {
  font-weight: 600;
  margin: 0;
  color: #2c3e50;
}

.activity-action {
  margin: 2px 0;
  color: #7f8c8d;
  font-size: 14px;
}

.activity-time {
  font-size: 12px;
  color: #95a5a6;
}

.activity-actions {
  display: flex;
  gap: 10px;
}

.btn-approve {
  background: #2ecc71;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-approve:hover {
  background: #27ae60;
}

.btn-reject {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-reject:hover {
  background: #c0392b;
}

/* Event Styles */
.event-date {
  background: #4F46E5;
  color: white;
  border-radius: 10px;
  padding: 10px;
  text-align: center;
  min-width: 60px;
  margin-right: 15px;
}

.event-day {
  font-size: 20px;
  font-weight: bold;
  line-height: 1;
}

.event-month {
  font-size: 12px;
  opacity: 0.9;
}

.event-content {
  flex: 1;
}

.event-title {
  font-weight: 600;
  margin: 0 0 5px 0;
  color: #2c3e50;
}

.event-time {
  font-size: 12px;
  color: #7f8c8d;
  background: #f8f9fa;
  padding: 4px 8px;
  border-radius: 6px;
}

.btn-delete-event {
  background: none;
  border: none;
  color: #e74c3c;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: background 0.3s ease;
}

.btn-delete-event:hover {
  background: #ffeaea;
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
}

.modal-content {
  background: white;
  border-radius: 15px;
  padding: 0;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25px 25px 0;
  margin-bottom: 20px;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.btn-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #7f8c8d;
  cursor: pointer;
  padding: 5px;
}

.btn-close:hover {
  color: #2c3e50;
}

.modal-body {
  padding: 0 25px 25px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2c3e50;
}

.form-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #4F46E5;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 25px;
}

.btn-cancel {
  background: #95a5a6;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-cancel:hover {
  background: #7f8c8d;
}

.btn-save {
  background: #4F46E5;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-save:hover {
  background: #4338CA;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #7f8c8d;
}

.empty-icon {
  font-size: 48px;
  color: #2ecc71;
  margin-bottom: 15px;
}

.empty-icon.fa-calendar-plus {
  color: #4F46E5;
}

.loading-state {
  text-align: center;
  font-size: 18px;
  color: #666;
  padding: 50px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-header,
  .activities-header,
  .events-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .activity-item,
  .event-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .activity-actions {
    align-self: flex-end;
  }
  
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>