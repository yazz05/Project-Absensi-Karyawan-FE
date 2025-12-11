<template>
  <div class="admin-layout">
    <!-- Header -->
    <header class="admin-header">
      <div class="header-left">
        <button @click="toggleSidebar" class="sidebar-toggle">
          <i class="fas fa-bars"></i>
        </button>
        <div class="logo-container">
          <img :src="logo" alt="NextSkill Logo" class="logo-image" />
        </div>
      </div>
      <div class="header-right">
        <div class="user-menu">
  <span>{{ currentUser.name }}</span>
  <button @click="logout" class="logout-btn">Logout</button>
</div>

      </div>
    </header>

    <!-- Main Wrapper -->
    <div class="admin-content-wrapper">
      <!-- Sidebar -->
      <aside class="admin-sidebar" :class="{ collapsed: sidebarCollapsed, show: sidebarOpen }">
        <nav class="sidebar-nav">
          <ul>
            <li>
              <RouterLink to="/admin" class="nav-item" exact-active-class="router-link-active">
                <i class="fas fa-tachometer-alt"></i>
                <span>Dashboard</span>
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/admin/karyawan" class="nav-item">
                <i class="fas fa-users"></i>
                <span>Data Karyawan</span>
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/admin/persetujuan-cuti" class="nav-item">
                <i class="fas fa-clock"></i>
                <span>Persetujuan Cuti</span>
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/admin/kelola-karyawan" class="nav-item">
                <i class="fas fa-user-cog"></i>
                <span>Kelola Karyawan</span>
              </RouterLink>
            </li>
            <li>
              <RouterLink to="/admin/profile" class="nav-item">
                <i class="fas fa-cog"></i>
                <span>Profile</span>
              </RouterLink>
            </li>
          </ul>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="admin-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
        <router-view />
      </main>
    </div>

    <!-- Mobile Overlay -->
    <div
      v-if="sidebarOpen && isMobile"
      class="mobile-overlay"
      @click="closeSidebar"
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, RouterLink, RouterView } from 'vue-router'

// ✅ IMPORT LOGO
import logo from '@/assets/NextSkill.png'

const router = useRouter()

const sidebarCollapsed = ref(false)
const sidebarOpen = ref(false)
const isMobile = ref(false)
const currentUser = ref({})

function toggleSidebar() {
  if (isMobile.value) {
    sidebarOpen.value = !sidebarOpen.value
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }
}

function closeSidebar() {
  sidebarOpen.value = false
}

function logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('user')
  router.push('/login')
}

function handleResize() {
  isMobile.value = window.innerWidth <= 768
  if (!isMobile.value) sidebarOpen.value = false
}

function loadUserData() {
  try {
    const userData = JSON.parse(localStorage.getItem('user') || '{}')
    if (!userData.role || !['admin', 'hrd'].includes(userData.role.toLowerCase())) {
      router.push('/login')
      return
    }
    currentUser.value = userData
  } catch (err) {
    console.error('Error loading user data:', err)
    router.push('/login')
  }
}

onMounted(() => {
  loadUserData()
  handleResize()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* CSS tetap sama seperti sebelumnya */
.admin-layout {
  min-height: 100vh;
  background-color: #f5f7fa;
}

/* Header */
.admin-header {
  height: 60px;
  background: linear-gradient(135deg, #ffffff 0%, #ffffff 100%);
  color: rgb(0, 0, 0);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.sidebar-toggle {
  background: none;
  border: none;
  color: rgb(0, 0, 0);
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  border-radius: 5px;
  transition: background 0.3s ease;
}

.sidebar-toggle:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Logo Container */
.logo-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-image {
  height: 35px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
  color: white;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  object-fit: cover;
}

.logout-btn {
  background: rgba(255, 0, 0, 0.2);
  border: none;
  color: rgb(0, 0, 0);
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.logout-btn:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* Layout */
.admin-content-wrapper {
  display: flex;
  margin-top: 60px;
}

.admin-sidebar {
  width: 250px;
  background: rgb(109, 52, 184);
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: fixed;
  left: 0;
  top: 60px;
  bottom: 0;
  overflow-y: auto;
  z-index: 999;
}

.admin-sidebar.collapsed {
  width: 60px;
}

.sidebar-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  color: #ffffff;
  text-decoration: none;
  transition: all 0.3s ease;
  gap: 12px;
  border-left: 3px solid transparent;
}

.nav-item:hover,
.nav-item.router-link-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: rgb(255, 196, 0);
  border-left: 3px solid #4facfe;
}

.nav-item i {
  font-size: 18px;
  width: 20px;
  text-align: center;
}

.collapsed .nav-item span {
  display: none;
}

.admin-main {
  flex: 1;
  margin-left: 250px;
  padding: 20px;
  transition: margin-left 0.3s ease;
  min-height: calc(100vh - 60px);
}

.admin-main.sidebar-collapsed {
  margin-left: 60px;
}

.mobile-overlay {
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
}

/* Responsive */
@media (max-width: 768px) {
  .admin-sidebar {
    transform: translateX(-100%);
  }

  .admin-sidebar.show {
    transform: translateX(0);
  }

  .admin-main {
    margin-left: 0;
  }

  .logo-text {
    font-size: 18px;
  }

  .logo-image {
    height: 30px;
  }

  .user-menu span {
    display: none;
  }
}

/* Untuk layar sangat kecil */
@media (max-width: 480px) {
  .logo-text {
    display: none;
  }
  
  .logo-container {
    gap: 5px;
  }
}
</style>