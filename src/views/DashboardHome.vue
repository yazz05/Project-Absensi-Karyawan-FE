<template>
  <section class="dashboard-home">
    <!-- Kartu status & jam kerja -->
    <div class="top-grid">
      <!-- Status hari ini -->
      <div class="card status-card">
        <div class="status-head">status hari ini</div>
        <div class="status-body">
          <div class="left">
            <div class="status-title">{{ statusTitle }}</div>
            <div class="status-sub">
              Terakhir diperbarui pada pukul {{ checkInTime || '-' }}
            </div>
          </div>
          <div class="right">
            <div class="circle">
              <i class="fas fa-check"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Jam kerja -->
      <div class="card time-card">
        <div class="time-head">jam kerja</div>
        <div class="time-body">
          <div class="time-value">{{ todayHours }}</div>
          <div class="time-sub">check in pada pukul {{ checkInTime || '-' }}</div>
          <div class="time-icon"><i class="fas fa-clock"></i></div>
        </div>
      </div>
    </div>

    <!-- Acara & Permintaan -->
    <div class="mid-grid">
      <!-- Acara -->
      <div class="card events-card">
        <div class="card-header">
          <i class="fas fa-calendar"></i>
          <h4>acara yang akan datang</h4>
        </div>
        <div class="events-list">
          <div
            v-for="ev in upcomingEvents"
            :key="ev.title + ev.datetime"
            class="event-row"
          >
            <div class="event-title">{{ ev.title }}</div>
            <div class="event-time">{{ ev.datetime }}</div>
          </div>
        </div>
      </div>

      <!-- Permintaan tertunda -->
      <div class="card requests-card">
        <div class="requests-head">permintaan tertunda</div>

        <div
          v-for="req in pendingRequests"
          :key="(req.title || '') + (req.dateRange || '')"
          class="request-box"
        >
          <div class="req-title">{{ req.title }}</div>
          <div class="req-dates">{{ req.dateRange }}</div>
          <div class="req-reason" v-if="req.reason">{{ req.reason }}</div>
          <span class="badge badge-warn">{{ req.status }}</span>
        </div>
      </div>
    </div>

    <!-- Riwayat Kehadiran -->
    <div class="card attendance-card">
      <h3 class="att-title">riwayat Kehadiran Terkini</h3>

      <div class="table-wrap">
        <table class="att-table">
          <thead>
            <tr>
              <th>tanggal</th>
              <th>check in</th>
              <th>check out</th>
              <th>jam</th>
              <th>status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in attendanceHistory" :key="row.date + row.checkIn">
              <td>{{ row.date }}</td>
              <td>{{ row.checkIn }}</td>
              <td>{{ row.checkOut }}</td>
              <td>{{ row.hours }}</td>
              <td>
                <span class="badge badge-ok">{{ row.status }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <button class="see-more" @click="showMoreAttendance">
          lihat lebih lanjut <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getTodayAttendance, getDashboardData } from '@/services/attendanceService'

const statusTitle = ref('Belum Hadir')
const checkInTime = ref(null)
const todayHours  = ref('-')

const upcomingEvents = ref([])
const pendingRequests = ref([])
const attendanceHistory = ref([])

const loading = ref(false)

async function fetchDashboard() {
  loading.value = true
  try {
    // status hari ini
    const today = await getTodayAttendance()

    statusTitle.value = today?.absen ? 'Hadir' : 'Belum Hadir'
    checkInTime.value = today?.data?.checkin_at || null

    // data dashboard lengkap
    const data = await getDashboardData()

    todayHours.value  = data?.timeCard?.todayHours || '-'
    // gunakan checkin dari timeCard jika lebih akurat
    checkInTime.value = data?.timeCard?.checkIn || checkInTime.value

    upcomingEvents.value   = data?.upcomingEvents || []
    pendingRequests.value  = data?.pendingRequests || []
    attendanceHistory.value = data?.attendanceHistory || []

  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(fetchDashboard)
</script>


<style scoped>
/* reset kecil */
*, *::before, *::after { box-sizing: border-box; }
.dashboard-home { display: flex; flex-direction: column; gap: 22px; }

/* cards */
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,.06);
}

/* grid */
.top-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.mid-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }

/* status */
.status-card { padding: 16px 18px; background: linear-gradient(135deg,#10b981 0%,#059669 100%); color:#fff; }
.status-head { font-size: 13px; opacity: .9; margin-bottom: 8px; text-transform: lowercase; }
.status-body { display: flex; align-items: center; justify-content: space-between; }
.status-title { font-size: 22px; font-weight: 800; line-height: 1; margin-bottom: 4px; }
.status-sub { font-size: 12px; opacity: .95; }
.circle { width: 48px; height: 48px; border-radius: 999px; display:grid; place-items:center; background: rgba(255,255,255,.22); }
.circle i { font-size: 20px; }

/* time */
.time-card { padding: 16px 18px; color:#fff; background: linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%); position: relative; }
.time-head { font-size: 13px; text-transform: lowercase; opacity: .95; margin-bottom: 8px; }
.time-value { font-size: 28px; font-weight: 800; line-height: 1; }
.time-sub { font-size: 12px; opacity: .95; }
.time-icon {
  position: absolute; right: 16px; top: 16px;
  width: 40px; height: 40px; border-radius: 999px;
  background: rgba(255,255,255,.22); display:grid; place-items:center;
}
.time-icon i { font-size: 16px; }

/* events */
.events-card { padding: 16px; background: linear-gradient(135deg,#a855f7 0%, #9333ea 100%); color:#fff; }
.card-header { display:flex; align-items:center; gap:8px; margin-bottom: 12px; }
.card-header h4 { font-size: 15px; font-weight: 700; text-transform: lowercase; }
.event-row {
  background: rgba(255,255,255,.18);
  border: 1px solid rgba(255,255,255,.28);
  border-radius: 10px;
  padding: 10px 12px;
  display:flex; justify-content:space-between; align-items:center;
  margin-bottom: 10px;
}
.event-row:last-child { margin-bottom: 0; }
.event-title { font-weight: 600; font-size: 14px; }
.event-time  { font-size: 12px; opacity: .95; }

/* requests */
.requests-card { padding: 16px; }
.requests-head { font-size: 15px; font-weight: 700; text-transform: lowercase; color:#1f2937; margin-bottom: 12px; }
.request-box {
  position: relative;
  border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; margin-bottom: 10px;
  background: #fff;
}
.req-title { font-weight: 700; font-size: 14px; margin-bottom: 2px; color:#111827; }
.req-dates { font-size: 12px; color:#6b7280; }
.req-reason { font-size: 12px; color:#374151; margin-top: 4px; }
.badge { display:inline-block; padding: 3px 8px; border-radius: 8px; font-size: 11px; font-weight: 600; }
.badge-warn { background: #fef3c7; color: #d97706; position:absolute; right:10px; top:10px; }

/* attendance */
.attendance-card { padding: 16px; }
.att-title { font-size: 16px; font-weight: 700; color:#1f2937; margin: 4px 0 14px; text-transform: lowercase; }
.table-wrap { overflow-x:auto; }
.att-table { width:100%; border-collapse: collapse; }
.att-table th {
  text-align:left; padding: 10px 8px; font-size: 12px; font-weight: 700;
  color:#6b7280; text-transform: lowercase; border-bottom:1px solid #e5e7eb;
}
.att-table td {
  padding: 12px 8px; font-size: 14px; color:#111827; border-bottom: 1px solid #f3f4f6;
}
.att-table tbody tr:hover { background:#fafafa; }
.badge-ok { background:#dcfce7; color:#16a34a; }

.table-footer { display:flex; justify-content:flex-end; padding-top: 10px; }
.see-more {
  border: 0; background: transparent; color:#6b46c1; font-weight:600; cursor:pointer;
  display:inline-flex; align-items:center; gap:6px;
}
.see-more:hover { color:#7c3aed; }

/* responsive */
@media (max-width: 1024px) {
  .top-grid, .mid-grid { grid-template-columns: 1fr; }
}
</style>
