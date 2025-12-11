<template>
  <div class="auth-page">
    <div class="auth-card">
      <LoginForm @loginSuccess="handleLoginSuccess" />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import LoginForm from '@/components/LoginForm.vue'

const router = useRouter()

const handleLoginSuccess = (user) => {
  // redirect sesuai role
  if (user.role === "Admin" || user.role === "HRD") {
    router.push("/admin")
  } else if (user.role === "Karyawan") {
    router.push("/karyawan")
  } else {
    router.push("/") // fallback
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f8f9fa;
  padding: 24px;
}

.auth-card {
  width: 90%; /* biar ada ruang kiri-kanan */
  max-width: 320px; /* batas maksimum card */
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .08);
  transition: all 0.3s ease;
}

/* Untuk layar menengah (tablet, 481px–768px) */
@media (max-width: 768px) {
  .auth-card {
    width: 80%;
    max-width: 360px;
    padding: 22px;
  }
}

/* Untuk layar kecil (HP) */
@media (max-width: 480px) {
  .auth-page {
    padding: 16px;
  }

  .auth-card {
    width: 85%;
    max-width: 280px;
    padding: 18px;
    border-radius: 10px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, .05);
  }
}
</style>