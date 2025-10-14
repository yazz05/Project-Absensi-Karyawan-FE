<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h2>Dashboard Overview</h2>
      <p>Selamat datang! Hari ini produktif.</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card green">
        <div class="stat-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-content">
          <h3>{{ totalKaryawan }}</h3>
          <p>Total Karyawan</p>
        </div>
      </div>

      <div class="stat-card blue">
        <div class="stat-icon">
          <i class="fas fa-user-check"></i>
        </div>
        <div class="stat-content">
          <h3>{{ hadirHariIni }}</h3>
          <p>Hadir Hari Ini</p>
        </div>
      </div>

      <div class="stat-card orange">
        <div class="stat-icon">
          <i class="fas fa-file-alt"></i>
        </div>
        <div class="stat-content">
          <h3>{{ pengajuanMenunggu }}</h3>
          <p>Pengajuan Menunggu</p>
        </div>
      </div>

      <div class="stat-card purple">
        <div class="stat-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="stat-content">
          <h3>{{ jamKerjaRataRata }}</h3>
          <p>Jam Kerja Rata-rata</p>
        </div>
      </div>
    </div>

    <!-- Chart Section -->
    <div class="chart-section">
      <div class="chart-card">
        <div class="chart-header">
          <h3>Grafik Kehadiran</h3>
          <div class="chart-controls">
            <select v-model="chartPeriod" @change="updateChart">
              <option value="minggini">Minggu Ini</option>
              <option value="bulanlalu">Bulan Lalu</option>
            </select>
          </div>
        </div>
        <div class="chart-container">
          <canvas id="attendanceChart" width="800" height="400"></canvas>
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
        <div class="activity-list">
          <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
            <div class="activity-avatar">
              <img :src="activity.avatar" :alt="activity.name">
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

        <!-- Empty state -->
        <div v-if="recentActivities.length === 0" class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <p>Semua pengajuan telah diproses!</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'AdminHome',
  data() {
    return {
      totalKaryawan: 1000,
      hadirHariIni: 959,
      pengajuanMenunggu: 5,
      jamKerjaRataRata: '8.2h',
      chartPeriod: 'minggini',
      recentActivities: [
        {
          id: 1,
          name: 'Jaeruddin',
          action: 'Izin sakit • 5 hari',
          time: 'Dikirim 2 jam yang lalu',
          avatar: 'https://via.placeholder.com/40'
        },
        {
          id: 2,
          name: 'Jaeruddin',
          action: 'Izin sakit • 5 hari', 
          time: 'Dikirim 2 jam yang lalu',
          avatar: 'https://via.placeholder.com/40'
        }
      ],
      chart: null,
      loading: false
    }
  },
  async mounted() {
    await this.loadDashboardData()
    this.initChart()
  },
  methods: {
    async loadDashboardData() {
      this.loading = true
      try {
        // Try to fetch real data from API
        const token = localStorage.getItem('access_token')
        const response = await axios.get('http://192.168.1.17:5000/admin/dashboard-stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data) {
          this.totalKaryawan = response.data.totalKaryawan || this.totalKaryawan
          this.hadirHariIni = response.data.hadirHariIni || this.hadirHariIni
          this.pengajuanMenunggu = response.data.pengajuanMenunggu || this.pengajuanMenunggu
          this.jamKerjaRataRata = response.data.jamKerjaRataRata || this.jamKerjaRataRata
          this.recentActivities = response.data.recentActivities || this.recentActivities
        }
      } catch (error) {
        console.log('Using mock data - API not available:', error.message)
        // Keep using mock data if API is not available
      } finally {
        this.loading = false
      }
    },

    initChart() {
      const canvas = document.getElementById('attendanceChart')
      if (!canvas) return

      const ctx = canvas.getContext('2d')

      // Sample data matching the image
      const data = [180, 165, 175, 160, 145, 90, 40]
      const labels = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

      this.drawChart(ctx, data, labels, canvas.width, canvas.height)
    },

    drawChart(ctx, data, labels, width, height) {
      const padding = 80
      const chartWidth = width - padding * 2
      const chartHeight = height - padding * 2
      const maxValue = 200

      // Clear canvas
      ctx.clearRect(0, 0, width, height)

      // Set font
      ctx.font = '12px Arial'
      ctx.fillStyle = '#666'

      // Draw grid lines and y-axis labels
      ctx.strokeStyle = '#e0e0e0'
      ctx.lineWidth = 1

      for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i
        const value = Math.round(maxValue - (maxValue / 4) * i)

        // Grid line
        ctx.beginPath()
        ctx.moveTo(padding, y)
        ctx.lineTo(width - padding, y)
        ctx.stroke()

        // Y-axis label
        ctx.textAlign = 'right'
        ctx.fillText(value.toString(), padding - 10, y + 4)
      }

      // Draw the line chart
      ctx.strokeStyle = '#667eea'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      data.forEach((value, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index
        const y = padding + chartHeight - (value / maxValue) * chartHeight

        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()

      // Draw points
      ctx.fillStyle = '#667eea'
      data.forEach((value, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index
        const y = padding + chartHeight - (value / maxValue) * chartHeight

        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fill()

        // White center
        ctx.fillStyle = 'white'
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#667eea'
      })

      // Draw x-axis labels
      ctx.fillStyle = '#666'
      ctx.textAlign = 'center'
      labels.forEach((label, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index
        ctx.fillText(label, x, height - padding + 20)
      })

      // Add title
      ctx.fillStyle = '#2c3e50'
      ctx.font = 'bold 14px Arial'
      ctx.textAlign = 'left'
      ctx.fillText('Kehadiran', padding, 30)
    },

    updateChart() {
      // Update chart based on selected period
      this.initChart()
    },

    async approveRequest(id) {
      try {
        const token = localStorage.getItem('access_token')

        // Try to call real API
        await axios.post(`http://192.168.1.17:5000/admin/requests/${id}/approve`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        // Update UI
        this.recentActivities = this.recentActivities.filter(activity => activity.id !== id)
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1)

        // Show success message if you have toast system
        console.log('Pengajuan disetujui')
      } catch (error) {
        console.error('Error approving request:', error)

        // Still update UI for demo purposes
        this.recentActivities = this.recentActivities.filter(activity => activity.id !== id)
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1)
      }
    },

    async rejectRequest(id) {
      try {
        const token = localStorage.getItem('access_token')

        // Try to call real API
        await axios.post(`http://192.168.1.14:5000/admin/requests/${id}/reject`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        // Update UI
        this.recentActivities = this.recentActivities.filter(activity => activity.id !== id)
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1)

        console.log('Pengajuan ditolak')
      } catch (error) {
        console.error('Error rejecting request:', error)

        // Still update UI for demo purposes
        this.recentActivities = this.recentActivities.filter(activity => activity.id !== id)
        this.pengajuanMenunggu = Math.max(0, this.pengajuanMenunggu - 1)
      }
    }
  }
}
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
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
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
.activities-section {
  margin-bottom: 30px;
}

.chart-card,
.activities-card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.chart-header,
.activities-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3,
.activities-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 20px;
  font-weight: 600;
}

.pending-count {
  background: #f39c12;
  color: white;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
}

.chart-controls select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
  font-size: 14px;
}

.chart-container {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

#attendanceChart {
  max-width: 100%;
  height: auto;
}

.activity-list {
  max-height: 400px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #eee;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-avatar {
  margin-right: 15px;
}

.activity-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.activity-content {
  flex: 1;
}

.activity-name {
  margin: 0 0 5px 0;
  font-weight: 600;
  color: #2c3e50;
  font-size: 16px;
}

.activity-action {
  color: #7f8c8d;
  font-size: 14px;
  margin: 0 0 5px 0;
}

.activity-time {
  color: #bdc3c7;
  font-size: 12px;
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

.empty-state p {
  font-size: 16px;
  margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .stat-card {
    padding: 20px;
  }

  .chart-header,
  .activities-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

  .activity-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .activity-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .chart-container {
    height: 300px;
  }

  .admin-dashboard {
    padding: 0 10px;
  }
}
</style>