<template>
  <section class="att-page">
    <!-- Title -->
    <div class="page-head">
      <h1>Manajemen <span class="highlight">Kehadiran</span></h1>
      <p>Pantau kehadiran harian Anda dan kelola waktu masuk serta keluar</p>
    </div>

    <!-- Top two cards -->
    <div class="top-grid">
      <!-- Status Hari Ini -->
      <div class="card status-card">
        <div class="status-title">Status Hari Ini</div>
        <div class="status-date">
          {{ formattedDate }} | {{ formattedTime }}
        </div>

        <div v-if="loading" class="status-box">
          <p>Memuat status absensi...</p>
        </div>

        <div v-else class="status-box">
          <div class="status-left">
            <div class="status-row">
              <span>check in:</span>
              <strong>{{ status.data?.checkin_at || '-' }}</strong>
            </div>
            <div class="status-row">
              <span>jam kerja:</span>
              <strong>{{ todayHours }}</strong>
            </div>
            <div class="status-row">
              <span>status:</span>
              <span class="badge" :class="status.absen ? 'badge-ok' : 'badge-bad'">
                {{ status.absen ? 'hadir' : 'belum hadir' }}
              </span>
            </div>
          </div>
          <div class="status-right">
            <div class="check-circle">
              <i class="fas fa-check" v-if="status.absen"></i>
              <i class="fas fa-times" v-else></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Pengisian Absen -->
      <div class="card action-card">
        <div class="action-head">pengisian absen</div>

        <button class="btn btn-in" :disabled="status.absen" @click="showCheckInModal = true">
          <i class="fas fa-sign-in-alt"></i> check in
        </button>

        <button 
          class="btn btn-out" 
          :disabled="!status.absen || !!checkOutTime" 
          @click="showCheckOutModal = true">
          <i class="fas fa-sign-out-alt"></i> check out
        </button>

        <!-- Auto WiFi pakai komponen terpisah -->
        <AutoWifi @done="afterAutoWifi" />

        <div class="loc-box">
          <div class="loc-title">Current Location: {{ location.building }}</div>
          <div class="loc-sub">IP: {{ location.ip }} | Wi-Fi: {{ location.wifi }}</div>
        </div>
      </div>
    </div>

    <!-- Riwayat Absensi -->
    <div class="card history-card">
      <div class="history-top">
        <h3>riwayat absensi</h3>

        <div class="tools">
          <button class="ghost"><i class="fas fa-ellipsis-h"></i></button>

          <label class="datepick">
            <input type="date" v-model="filterDate" />
            <i class="far fa-calendar"></i>
          </label>

          <button class="export"><i class="fas fa-file-export"></i> export</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>tanggal</th>
              <th>check in</th>
              <th>check out</th>
              <th>jam</th>
              <th>lokasi/metode</th>
              <th>status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in filteredHistory" :key="idx">
              <td>{{ row.date }}</td>
              <td>{{ row.checkIn }}</td>
              <td>{{ row.checkOut }}</td>
              <td>
                <!-- kalau belum checkout → tampilkan jam kerja realtime -->
                <span v-if="row.checkIn && !row.checkOut">
                  {{ calculateWorkHours(row.checkIn, now) }}
                </span>
                <span v-else>
                  {{ row.hours }}
                </span>
              </td>
              <td>
                <div class="loc-main">{{ row.location }}</div>
                <div class="loc-mini">{{ row.detail }}</div>
              </td>
              <td><span class="badge badge-ok">{{ row.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="hist-foot">
        <span class="entries">Showing {{ filteredHistory.length }} of {{ history.length }} entries</span>
        <div class="pager">
          <button class="ghost"><i class="fas fa-angle-left"></i></button>
          <button class="page active">1</button>
          <button class="page">2</button>
          <button class="page">3</button>
          <button class="ghost"><i class="fas fa-angle-right"></i></button>
        </div>
      </div>
    </div>

    <!-- Modal Check In Form -->
    <CheckInForm 
      v-if="showCheckInModal" 
      @close="showCheckInModal = false" 
      @submit="handleCheckInSubmit" 
    />

    <!-- Modal Check Out Confirm -->
    <CheckOutForm 
      v-if="showCheckOutModal" 
      @close="showCheckOutModal = false" 
      @confirm="handleCheckOutConfirm" 
    />
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'
import api from '@/services/api'
import CheckInForm from '@/components/CheckInForm.vue'
import CheckOutForm from '@/components/CheckOutForm.vue'
import AutoWifi from '@/components/AutoWifi.vue'   // <-- Import komponen AutoWifi

// --- clock global ---
const now = ref(new Date())
let clockInterval = null

const formattedDate = computed(() => {
  return now.value.toLocaleDateString('id-ID', { 
    day: 'numeric', month: 'long', year: 'numeric' 
  })
})
const formattedTime = computed(() => {
  return now.value.toLocaleTimeString('id-ID', { 
    hour: '2-digit', minute: '2-digit', second: '2-digit' 
  })
})

// --- state status hari ini ---
const status = ref({ absen: false, data: {} })
const loading = ref(true)
const todayHours = ref('-')
const checkOutTime = ref('')
const showCheckInModal = ref(false)
const showCheckOutModal = ref(false)
let workInterval = null

function calculateWorkHours(checkInTime, current = new Date()) {
  if (!checkInTime) return '-'
  const start = new Date(checkInTime)
  const diffMs = current - start
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours} jam ${minutes} menit`
}

async function fetchStatusHariIni() {
  loading.value = true
  try {
    const token = localStorage.getItem('access_token')
    const res = await axios.get('http://192.168.18.3:5000/attendance/today', {
      headers: { Authorization: `Bearer ${token}` }
    })
    status.value = res.data

    if (status.value.absen && status.value.data?.checkin_at) {
      if (status.value.data.checkout_at) {
        // sudah checkout → stop timer
        const start = new Date(status.value.data.checkin_at)
        const end = new Date(status.value.data.checkout_at)
        const diffMs = end - start
        const hours = Math.floor(diffMs / (1000 * 60 * 60))
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
        todayHours.value = `${hours} jam ${minutes} menit`
        if (workInterval) clearInterval(workInterval)
      } else {
        // masih aktif → jalanin timer realtime
        todayHours.value = calculateWorkHours(status.value.data.checkin_at, now.value)
        if (workInterval) clearInterval(workInterval)
        workInterval = setInterval(() => {
          todayHours.value = calculateWorkHours(status.value.data.checkin_at, now.value)
        }, 60 * 1000)
      }
    }
  } catch (err) {
    console.error('Error fetch today:', err)
  } finally {
    loading.value = false
  }
}

// lokasi dummy
const location = ref({
  building: 'Office Building A',
  ip: '192.168.1.105',
  wifi: 'OfficeNet._Main'
})

// --- history dari /dashboard ---
const filterDate = ref('')
const history = ref([])

const filteredHistory = computed(() => {
  if (!filterDate.value) return history.value
  const d = new Date(filterDate.value)
  const key = d.toLocaleDateString('en-US', { month: 'short' })
  return history.value.filter(r => r.date.startsWith(key))
})

async function fetchDashboard() {
  try {
    const { data } = await api.post('/dashboard')

    const checkInRaw = data?.timeCard?.checkInRaw
    const checkOutRaw = data?.timeCard?.checkOutRaw

    if (checkInRaw && !checkOutRaw) {
      // Masih aktif (belum checkout) → update realtime
      if (workInterval) clearInterval(workInterval)
      todayHours.value = calculateWorkHours(checkInRaw)
      workInterval = setInterval(() => {
        todayHours.value = calculateWorkHours(checkInRaw)
      }, 60 * 1000) // update tiap menit
    } else {
      // Sudah checkout atau belum checkin
      todayHours.value = data?.timeCard?.todayHours || '-'
      if (workInterval) clearInterval(workInterval)
    }

    // --- isi riwayat absensi ---
    const rows = (data?.attendanceHistory || []).map(r => ({
      date: r.date,
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      hours: r.hours,
      location: r.lokasi_metode || '-',
      detail: r.lokasi_metode === 'wifi'
        ? `Wi-Fi: ${r.wifi || '-'} | IP: ${r.ip || '-'}` : 
        (r.lokasi_metode === 'manual' ? 'Input manual' : ''),
      status: r.status
    }))
    history.value = rows

    checkOutTime.value =
      rows[0]?.checkOut && rows[0].checkOut !== '-' ? rows[0].checkOut : ''
  } catch (error) {
    console.error('Error fetching dashboard:', error)
  }
}

// --- actions ---
async function handleCheckInSubmit(formData) {
  try {
    await api.post('/attendance/manual', formData)
    showCheckInModal.value = false
    alert('Check-in berhasil!')
    await fetchStatusHariIni()
    await fetchDashboard()
  } catch (error) {
    console.error('Error check-in:', error)
  }
}

async function handleCheckOut() {
  try {
    const jam = now.value.toTimeString().slice(0,5)

    const formData = new URLSearchParams()
    formData.append('jam', jam)

    await api.post('attendance/checkout', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    if (workInterval) clearInterval(workInterval)

    await fetchStatusHariIni()
    await fetchDashboard()

    alert('Check-out berhasil!')
  } catch (error) {
    console.error('Error check-out:', error)
    alert('Check-out gagal!')
  }
}

async function handleCheckOutConfirm() {
  showCheckOutModal.value = false
  await handleCheckOut()
}

// --- callback dari AutoWifi.vue ---
async function afterAutoWifi() {
  await fetchStatusHariIni()
  await fetchDashboard()
}

onMounted(() => {
  // clock jalan tiap detik
  clockInterval = setInterval(() => {
    now.value = new Date()
  }, 1000)

  fetchStatusHariIni()
  fetchDashboard()
})

onBeforeUnmount(() => {
  if (workInterval) clearInterval(workInterval)
  if (clockInterval) clearInterval(clockInterval)
})
</script>

<style scoped>
/* ===== BASE ===== */
*, *::before, *::after {
  box-sizing: border-box;
}

.att-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.page-head h1 {
  font-size: 28px;
  margin: 0;
  font-weight: 800;
  color: #111827;
}

.page-head .highlight {
  color: #6b21a8;
}

.page-head p {
  margin: 6px 0 0;
  color: #6b7280;
}

/* ===== GRID ===== */
.top-grid {
  display: grid;
  grid-template-columns: 1.3fr .9fr;
  gap: 18px;
}

@media (max-width: 1024px) {
  .top-grid {
    grid-template-columns: 1fr;
  }
}

/* ===== CARD ===== */
.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,.06);
}

/* ===== STATUS CARD ===== */
.status-card {
  padding: 18px;
  color: #fff;
  background: linear-gradient(135deg, #9333ea 0%, #7e22ce 60%, #6d28d9 100%);
}

.status-title {
  font-size: 18px;
  font-weight: 800;
  text-transform: lowercase;
}

.status-date {
  font-size: 12px;
  opacity: .92;
  margin-top: 2px;
}

.status-box {
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  font-size: 13px;
}

.status-row strong {
  font-size: 13px;
}

.badge {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
}

.badge-ok {
  background: #dcfce7;
  color: #16a34a;
}

.badge-bad {
  background: #fee2e2;
  color: #b91c1c;
}

.check-circle {
  width: 52px;
  height: 52px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: rgba(255,255,255,.25);
}

.check-circle i {
  font-size: 20px;
}

/* ===== ACTION CARD ===== */
.action-card {
  padding: 14px 16px;
}

.action-head {
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 10px;
  text-transform: lowercase;
}

.btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  border: 0;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  margin-bottom: 10px;
  transition: filter .15s, opacity .15s;
}

.btn:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.btn-in  { background: #22c55e; }
.btn-out { background: #ef4444; }
.btn-wifi { background: #7c3aed; }

.btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.loc-box {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed #e5e7eb;
  font-size: 12px;
  color: #6b7280;
}

.loc-title { color: #374151; }
.loc-sub { opacity: .9; }

/* ===== HISTORY ===== */
.history-card {
  padding: 14px 16px;
}

.history-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  flex-wrap: wrap; /* biar isi nggak maksa satu baris */
}

.history-top h3 {
  margin: 6px 0;
  font-size: 16px;
  font-weight: 700;
  text-transform: lowercase;
  color: #111827;
}

.tools {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

/* ===== EXPORT BUTTON FIX ===== */
.export {
  border: 0;
  background: #8b5cf6;
  color: #fff;
  padding: 9px 12px;
  border-radius: 999px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export i {
  margin-right: 6px;
}

.export:hover {
  filter: brightness(1.1);
}

/* Jika tombol export melewati batas layar kecil, auto-center */
@media (max-width: 768px) {
  .tools {
    width: 100%;
    justify-content: center;
  }

  .export {
    margin-top: 8px;
    position: relative;
    right: auto;
    margin-left: auto;
    margin-right: auto;
    display: flex;
    justify-content: center;
  }
}

/* ===== TABLE ===== */
.table-wrap {
  overflow-x: auto;
  margin-top: 8px;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  text-align: left;
  padding: 10px 8px;
  font-size: 12px;
  font-weight: 700;
  color: #6b7280;
  text-transform: lowercase;
  border-bottom: 1px solid #e5e7eb;
}

.table td {
  padding: 12px 8px;
  font-size: 14px;
  color: #111827;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: top;
}

.table tbody tr:hover {
  background: #fafafa;
}

.loc-main {
  font-weight: 600;
  color: #374151;
}

.loc-mini {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

/* ===== FOOT ===== */
.hist-foot {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.entries {
  color: #6b7280;
  font-size: 13px;
}

.pager {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page {
  border: 1px solid #e5e7eb;
  background: #fff;
  padding: 6px 10px;
  font-size: 13px;
  border-radius: 6px;
  cursor: pointer;
}

.page.active {
  background: #7c3aed;
  color: #fff;
  border-color: #7c3aed;
}

/* ===== RESPONSIVE ===== */

/* Tablet (<=1024px) */
@media (max-width: 1024px) {
  .page-head h1 {
    font-size: 24px;
  }

  .status-row {
    font-size: 12px;
  }

  .table th,
  .table td {
    font-size: 12px;
  }

  .export {
    padding: 8px 10px;
    font-size: 12px;
  }

  .datepick input {
    font-size: 12px;
  }
}

/* Mobile (<=768px) */
@media (max-width: 768px) {
  .att-page {
    padding: 0 10px;
  }

  .page-head h1 {
    font-size: 20px;
    text-align: center;
  }

  .page-head p {
    font-size: 13px;
    text-align: center;
  }

  .top-grid {
    grid-template-columns: 1fr;
  }

  .status-card,
  .action-card {
    padding: 12px;
  }

  .status-box {
    flex-direction: column;
    gap: 10px;
  }

  .status-left {
    text-align: center;
  }

  .check-circle {
    width: 44px;
    height: 44px;
  }

  .btn {
    font-size: 13px;
    padding: 10px;
  }

  .table-wrap {
    overflow-x: auto;
  }

  .table th,
  .table td {
    font-size: 12px;
    white-space: nowrap;
  }

  .hist-foot {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .entries {
    font-size: 12px;
  }
}

/* Extra kecil (<=480px) */
@media (max-width: 480px) {
  .page-head h1 {
    font-size: 18px;
  }

  .status-title {
    font-size: 15px;
  }

  .btn {
    font-size: 12px;
  }

  .table th,
  .table td {
    font-size: 11px;
  }

  .export {
    font-size: 11px;
    padding: 6px 8px;
  }
}
</style>