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
.auth-page{
  min-height:100vh;
  display:flex;justify-content:center;align-items:center;
  background:#f8f9fa;padding:24px;
}
.auth-card{
  width:100%;max-width:420px;
  background:#fff;border:1px solid #e5e7eb;border-radius:12px;
  padding:28px;box-shadow:0 10px 30px rgba(0,0,0,.08);
}
</style>
