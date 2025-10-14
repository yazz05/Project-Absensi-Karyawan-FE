<template>
  <div class="dashboard-container">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <img src="@/assets/NextSkill.png" alt="NextSkill" class="logo" />
      </div>

      <nav class="sidebar-nav">
        <ul>
          <!-- PERBAIKI: Gunakan route name yang konsisten -->
          <li :class="['nav-item', { active: $route.name === 'karyawan-dashboard' }]">
            <RouterLink to="/karyawan" class="link">
              <i class="fas fa-th-large"></i><span>Dashboard</span>
            </RouterLink>
          </li>

          <li :class="['nav-item', { active: $route.name === 'karyawan-attendance' }]">
            <RouterLink to="/karyawan/attendance" class="link">
              <i class="fas fa-calendar-check"></i><span>Kehadiran Hari Ini</span>
            </RouterLink>
          </li>

          <li :class="['nav-item', { active: $route.name === 'karyawan-pengajuan' }]">
            <RouterLink to="/karyawan/pengajuan" class="link">
              <i class="fas fa-file-alt"></i><span>Pengajuan</span>
            </RouterLink>
          </li>

          <li :class="['nav-item', { active: $route.name === 'karyawan-profile' }]">
            <RouterLink to="/karyawan/profile" class="link">
              <i class="fas fa-user"></i><span>Profil</span>
            </RouterLink>
          </li>
        </ul>

        <hr class="divider" />

        <button class="logout-btn" @click="logout">
          <i class="fas fa-sign-out-alt"></i><span>Logout</span>
        </button>
      </nav>
    </aside>

    <!-- Main -->
    <main class="main-content">
      <!-- PERBAIKI: Kondisi class yang lebih sederhana -->
      <header class="content-header" :class="{ 'has-title': showTitle }">
        <!-- Kiri: tampil hanya di halaman dashboard -->
        <div class="header-left" v-if="showTitle">
          <h1>Dashboard karyawan</h1>
          <p class="header-subtitle">
            Selamat datang kembali! Berikut ringkasan kehadiran Anda hari ini
          </p>
        </div>

        <!-- Kanan: tanggal & jam – selalu tampil -->
        <div class="header-right">
          <div class="date-time">
            <p class="current-date">{{ currentDate }}</p>
            <p class="current-time">{{ currentTime }}</p>
          </div>
        </div>
      </header>

      <!-- Loading state untuk debugging -->
      <div v-if="loading" class="loading-state">
        <p>Loading dashboard...</p>
      </div>

      <!-- Halaman anak -->
      <RouterView v-else />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// PERBAIKI: Computed property untuk kondisi yang lebih jelas
const showTitle = computed(() => {
  return route.name === 'karyawan-dashboard'
})

const currentDate = ref('')
const currentTime = ref('')
const loading = ref(false)

function formatTanggalID(d = new Date()) {
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

function formatJam(d = new Date()) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

let timer
onMounted(() => {
  console.log('UserDashboard mounted') // Debug log
  
  const now = new Date()
  currentDate.value = formatTanggalID(now)
  currentTime.value = formatJam(now)
  
  timer = setInterval(() => {
    const t = new Date()
    currentDate.value = formatTanggalID(t)
    currentTime.value = formatJam(t)
  }, 1000)
})

onBeforeUnmount(() => { 
  if (timer) clearInterval(timer) 
})

const logout = () => {
  if (!confirm('Yakin ingin logout?')) return
  localStorage.removeItem('user')
  localStorage.removeItem('access_token') // TAMBAHKAN INI
  sessionStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
*, *::before, *::after { box-sizing: border-box; }

.dashboard-container {
  display: flex; min-height: 100vh;
  background: #f8f9fa; color: #111827;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif;
}

/* ===== Sidebar ===== */
.sidebar{
  width:260px; color:#fff;
  background: linear-gradient(135deg, #AE75DA 0%, #9333ea 100%);
  position: fixed; left:0; top:0; bottom:0;
  display:flex; flex-direction:column;
}
.sidebar-header{ padding:16px 20px; border-bottom:1px solid rgba(255,255,255,.15); }
.logo{ width:150px; height:auto; display:block; }

.sidebar-nav{ flex:1; display:flex; flex-direction:column; padding:10px 0; }
.sidebar-nav ul{ list-style:none; margin:0; padding:0; }
.nav-item{ margin:4px 0; }
.link{
  display:flex; align-items:center; gap:12px;
  margin:0 12px; padding:12px 16px;
  color:rgba(255,255,255,.92); text-decoration:none;
  border-radius:8px; transition: background .15s, color .15s;
}
.link i{ width:18px; text-align:center; }
.nav-item.active .link{ background:#fff; color:#6b46c1; font-weight:700; }
.link:hover{ background: rgba(255,255,255,.12); }
.divider{ border:none; border-top:1px solid rgba(255,255,255,.15); margin:8px 16px 10px; }

.logout-btn{
  display:flex; align-items:center; gap:12px;
  margin:0 12px 12px; padding:12px 16px;
  background:transparent; color:#fff; border:0; cursor:pointer;
  border-radius:8px; transition: background .15s;
}
.logout-btn:hover{ background: rgba(255,255,255,.12); }
.logout-btn i{ width:18px; text-align:center; }

/* ===== Main ===== */
.main-content{ flex:1; margin-left:260px; padding:26px 28px; }

/* Header */
.content-header{
  display:flex; align-items:flex-start;
  margin-bottom:20px;
}
.content-header.compact{ margin-bottom:12px; }

/* 👉 samain offset judul dengan halaman Kehadiran */
.content-header.with-title .header-left{
  margin-top: 50px;  /* adjust 20–28px sesuai selera */
}

.header-left h1{ margin:0 0 6px; font-size:28px; font-weight:800; color:#111827; }
.header-subtitle{ margin:0; color:#6b7280; }

/* Tanggal/jam tetap kanan walau sendirian */
.header-right{
  margin-left: auto;
  text-align: right;
  display: flex; flex-direction: column; align-items: flex-end;
}
.current-date{ margin:0; font-weight:600; }
.current-time{ margin:2px 0 0; color:#6b7280; font-size:14px; }

/* Responsif */
@media (max-width: 1024px) {
  .main-content{ margin-left:0; padding:20px; }
  .content-header{ flex-direction:column; gap:10px; }
  .header-right{ margin-left:0; align-items:flex-start; text-align:left; }
}
</style>