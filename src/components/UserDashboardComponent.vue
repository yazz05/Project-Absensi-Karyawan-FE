<template>
  <div class="dashboard-container" :class="{ 'sidebar-open': sidebarOpen }">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ show: sidebarOpen }">
      <div class="sidebar-header">
        <img src="@/assets/NextSkill.png" alt="NextSkill" class="logo" />
        <button class="close-btn" @click="toggleSidebar">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <nav class="sidebar-nav">
        <ul>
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

        <button class="logout-btn" @click="showLogoutPopup = true">
          <i class="fas fa-sign-out-alt"></i><span>Logout</span>
        </button>
      </nav>
    </aside>

    <!-- Main -->
    <main class="main-content">
      <header class="content-header" :class="{ 'has-title': showTitle }">
        <button class="sidebar-toggle" @click="toggleSidebar">
          <i class="fas fa-bars"></i>
        </button>

        <div class="header-left" v-if="showTitle">
          <h1>Dashboard karyawan</h1>
          <p class="header-subtitle">
            Selamat datang kembali! Berikut ringkasan kehadiran Anda hari ini
          </p>
        </div>

        <div class="header-right">
          <div class="date-time">
            <p class="current-date">{{ currentDate }}</p>
            <p class="current-time">{{ currentTime }}</p>
          </div>
        </div>
      </header>

      <div v-if="loading" class="loading-state">
        <p>Loading dashboard...</p>
      </div>

      <RouterView v-else />
    </main>

    <!-- Logout Confirmation Popup -->
    <div v-if="showLogoutPopup" class="popup-overlay" @click.self="showLogoutPopup = false">
      <div class="logout-popup">
        <div class="popup-header">
          <i class="fas fa-sign-out-alt"></i>
          <h3>Konfirmasi Logout</h3>
        </div>
        <div class="popup-body">
          <p>Yakin ingin logout?</p>
        </div>
        <div class="popup-footer">
          <button class="btn-cancel" @click="showLogoutPopup = false">Batal</button>
          <button class="btn-confirm" @click="logout">Ya</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// tampilkan judul hanya di dashboard
const showTitle = computed(() => route.name === 'karyawan-dashboard')

// data waktu
const currentDate = ref('')
const currentTime = ref('')
const loading = ref(false)

// sidebar toggle
const sidebarOpen = ref(false)
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

// logout popup state
const showLogoutPopup = ref(false)

// format tanggal dan jam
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

// fungsi logout
const logout = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('access_token')
  sessionStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
*, *::before, *::after { box-sizing: border-box; }

.dashboard-container {
  display: flex;
  min-height: 100vh;
  background: #f8f9fa;
  color: #111827;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif;
  transition: all 0.3s ease;
}

/* ===== Sidebar ===== */
.sidebar {
  width: 260px;
  color: #fff;
  background: linear-gradient(135deg, #AE75DA 0%, #9333ea 100%);
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease;
}

.sidebar-header {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255,255,255,.15);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  width: 150px;
  height: auto;
  display: block;
}

.close-btn {
  display: none;
  background: transparent;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 0;
}

.sidebar-nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  margin: 4px 0;
}

.link {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 12px;
  padding: 12px 16px;
  color: rgba(255,255,255,.92);
  text-decoration: none;
  border-radius: 8px;
  transition: background .15s, color .15s;
}

.link i { width: 18px; text-align: center; }

.nav-item.active .link {
  background: #fff;
  color: #6b46c1;
  font-weight: 700;
}

.link:hover { background: rgba(255,255,255,.12); }

.divider {
  border: none;
  border-top: 1px solid rgba(255,255,255,.15);
  margin: 8px 16px 10px;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 12px 12px;
  padding: 12px 16px;
  background: transparent;
  color: #fff;
  border: 0;
  cursor: pointer;
  border-radius: 8px;
  transition: background .15s;
}

.logout-btn:hover { background: rgba(255,255,255,.12); }
.logout-btn i { width: 18px; text-align: center; }

/* ===== Main ===== */
.main-content {
  flex: 1;
  margin-left: 260px;
  padding: 26px 28px;
  transition: all 0.3s ease;
}

/* ===== Header ===== */
.content-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left h1 {
  margin: 0 0 6px;
  font-size: 24px; /* lebih kecil dari sebelumnya */
  font-weight: 800;
  color: #111827;
}

.header-subtitle {
  margin: 0;
  color: #6b7280;
  font-size: 13px; /* tambah font size biar proporsional */
}

.header-right {
  margin-left: auto;
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.current-date {
  margin: 0;
  font-weight: 600;
  font-size: 13px;
}

.current-time {
  margin: 2px 0 0;
  color: #6b7280;
  font-size: 12px;
}

/* ===== Responsive ===== */
.sidebar-toggle {
  display: none;
  background: transparent;
  border: none;
  color: #6b46c1;
  font-size: 22px;
  cursor: pointer;
  margin-right: 12px;
}

/* ============ Responsive Text ============ */
@media (max-width: 1024px) {
  .main-content {
    margin-left: 0;
    padding: 20px;
  }

  .sidebar {
    position: fixed;
    top: 0; left: 0; bottom: 0;
    transform: translateX(-100%);
    z-index: 2000;
  }

  .sidebar.show {
    transform: translateX(0);
  }

  .close-btn {
    display: block;
  }

  .sidebar-toggle {
    display: inline-block;
  }

  .dashboard-container.sidebar-open::after {
    content: '';
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.3);
    backdrop-filter: blur(2px);
    z-index: 1000;
  }

  /* Ukuran teks lebih kecil di tablet/hp */
  .header-left h1 {
    font-size: 18px;
  }

  .header-subtitle {
    font-size: 11px;
  }

  .current-date {
    font-size: 11px;
  }

  .current-time {
    font-size: 10px;
  }
}

@media (max-width: 480px) {
  .header-left h1 {
    font-size: 16px;
  }
  .header-subtitle {
    font-size: 10px;
  }
  .current-date {
    font-size: 10px;
  }
  .current-time {
    font-size: 9px;
  }
}

/* === Fix Layout Overflow & Responsive === */
/* === FIX overflow pada halaman KehadiranHariIni.vue === */
.att-page, 
.content-header {
  max-width: 100% !important;
  overflow-x: hidden !important;
  box-sizing: border-box;
}

.main-content {
  max-width: 100%;
  overflow-x: hidden;
}

.top-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  max-width: 100%;
}

@media (max-width: 1024px) {
  .top-grid {
    grid-template-columns: 1fr;
  }
}

/* ===== Logout Popup Styles ===== */
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 3000;
  animation: fadeIn 0.2s ease-out;
}

.logout-popup {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 400px;
  overflow: hidden;
  animation: slideUp 0.3s ease-out;
}

.popup-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px 0;
  color: #9333ea;
}

.popup-header i {
  font-size: 20px;
}

.popup-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.popup-body {
  padding: 16px 24px 20px;
}

.popup-body p {
  margin: 0;
  color: #4b5563;
  font-size: 15px;
  line-height: 1.5;
}

.popup-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px 20px;
  border-top: 1px solid #e5e7eb;
}

.btn-cancel, .btn-confirm {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
}

.btn-cancel {
  background-color: #f3f4f6;
  color: #4b5563;
}

.btn-cancel:hover {
  background-color: #e5e7eb;
}

.btn-confirm {
  background-color: #9333ea;
  color: white;
}

.btn-confirm:hover {
  background-color: #7e22ce;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive popup */
@media (max-width: 480px) {
  .logout-popup {
    width: 95%;
    margin: 0 10px;
  }
  
  .popup-header, .popup-body, .popup-footer {
    padding-left: 20px;
    padding-right: 20px;
  }
  
  .popup-header h3 {
    font-size: 16px;
  }
  
  .popup-body p {
    font-size: 14px;
  }
  
  .btn-cancel, .btn-confirm {
    padding: 8px 16px;
    font-size: 13px;
  }
}
</style>