import { createRouter, createWebHistory } from 'vue-router'

console.log('🔄 Router loading...')

// ====================
// AUTH VIEWS
// ====================
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

// ====================
// KARYAWAN LAYOUT + VIEWS
// ====================
import UserDashboardComponent from '../components/UserDashboardComponent.vue'
import DashboardHome from '../views/DashboardHome.vue'
import KehadiranHariIni from '../views/KehadiranHariIni.vue'
import ProfileView from '../views/ProfileView.vue'
import PengajuanView from '../views/PengajuanView.vue'

// ====================
// ADMIN LAYOUT + VIEWS
// ====================
import AdminDashboardComponent from '../components/AdminDashboardComponent.vue'
import AdminHome from '../views/admin/AdminHome.vue'
import DataKaryawan from '../views/admin/DataKaryawan.vue'
import PersetujuanCuti from '../views/admin/PersetujuanCuti.vue'
import KelolaKaryawan from '../views/admin/KelolaKaryawan.vue' // ✅ TAMBAHKAN IMPORT
import ProfileAdmin from '../views/admin/ProfileAdmin.vue'

// ====================
// HELPER LOGIN
// ====================
const getUser = () => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const isAuthenticated = () => !!localStorage.getItem('access_token')

// ====================
// ROUTER SETUP
// ====================
const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Default redirect
    {
      path: '/',
      redirect: () => {
        const user = getUser()
        if (!user || !user.role) return '/login'
        const role = user.role.toLowerCase()
        if (['admin', 'hrd'].includes(role)) return '/admin'
        if (['karyawan', 'pegawai'].includes(role)) return '/karyawan' // ✅ TAMBAHKAN 'pegawai'
        return '/login'
      },
    },

    // ====================
    // AUTH
    // ====================
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true },
    },

    // ====================
    // KARYAWAN
    // ====================
    {
      path: '/karyawan',
      component: UserDashboardComponent,
      meta: { requiresAuth: true, role: ['karyawan', 'pegawai'] }, // ✅ TAMBAHKAN 'pegawai'
      children: [
        { path: '', name: 'karyawan-dashboard', component: DashboardHome },
        { path: 'attendance', name: 'karyawan-attendance', component: KehadiranHariIni },
        { path: 'profile', name: 'karyawan-profile', component: ProfileView },
        { path: 'pengajuan', name: 'karyawan-pengajuan', component: PengajuanView },
      ],
    }, 

    // ====================
    // ADMIN
    // ====================
    {
      path: '/admin',
      component: AdminDashboardComponent,
      meta: { requiresAuth: true, role: 'admin' },
      children: [
        { path: '', name: 'admin-dashboard', component: AdminHome },
        { path: 'karyawan', name: 'admin-data-karyawan', component: DataKaryawan },
        { path: 'persetujuan-cuti', name: 'admin-persetujuan-cuti', component: PersetujuanCuti },
        { path: 'kelola-karyawan', name: 'admin-kelola-karyawan', component: KelolaKaryawan }, 
        { path: 'profile', name: 'admin-profile', component: ProfileAdmin },
      ],
    },

    // ====================
    // FALLBACK
    // ====================
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// ====================
// NAVIGATION GUARD
// ====================
router.beforeEach((to, from, next) => {
  console.log(`🔀 Navigating: ${from.fullPath} -> ${to.fullPath}`)

  let user = getUser()
  let loggedIn = isAuthenticated()

  // 🧠 Fix: jika token masih ada tapi data user kosong / rusak
  if (loggedIn && (!user || !user.role)) {
    console.warn('⚠️ Token ditemukan tapi data user kosong — reset localStorage.')
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    loggedIn = false
    user = null
    return next('/login')
  }

  const needAuth = to.matched.some(r => r.meta.requiresAuth)
  const guestOnly = to.matched.some(r => r.meta.guestOnly)

  // 🔒 Belum login tapi akses halaman butuh login
  if (needAuth && !loggedIn) {
    console.warn('⛔ Belum login, diarahkan ke halaman login.')
    return next({ name: 'login' })
  }

  // 🧭 Sudah login tapi ke halaman login/register
  if (guestOnly && loggedIn) {
    if (['admin', 'hrd'].includes(user?.role?.toLowerCase())) {
      console.log('👑 Admin login — redirect ke /admin')
      return next('/admin')
    }
    if (['karyawan', 'pegawai'].includes(user?.role?.toLowerCase())) { // ✅ TAMBAHKAN 'pegawai'
      console.log('👷 Karyawan/Pegawai login — redirect ke /karyawan')
      return next('/karyawan')
    }
    return next('/')
  }

  // 👮 Cek role jika butuh role tertentu
  if (needAuth && to.meta.role) {
    const role = user?.role?.toLowerCase()
    const allowedRoles = Array.isArray(to.meta.role) 
      ? to.meta.role.map(r => r.toLowerCase())
      : [to.meta.role.toLowerCase()]

   // ✅ Perbaikan: Cek apakah role user termasuk dalam allowedRoles
    if (!allowedRoles.includes(role)) {
      const target = ['admin', 'hrd'].includes(role) ? '/admin' : '/karyawan'
      if (to.path !== target) {
        console.warn(`🚫 Role mismatch: ${role} mencoba akses ${allowedRoles.join(', ')}`)
        return next(target)
      } else {
        return next() // Jangan redirect ke path yang sama
      }
    }
  }

  next()
})

// ====================
// DEBUG NAVIGATION
// ====================
router.afterEach((to) => { // ✅ HAPUS parameter yang tidak digunakan
  console.log('✅ Navigation completed:', to.fullPath)
  console.log('📄 Matched components:', to.matched.map(m => m.components))
})

export default router