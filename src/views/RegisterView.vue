<template>
  <div class="auth-page">
    <div class="auth-card">
      <RegisterForm @registerSuccess="toLogin" />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import RegisterForm from '@/components/RegisterForm.vue'

const router = useRouter()
const toLogin = () => router.push('/login')
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f8f9fa;
  padding: 20px;
}

/* Card container */
.auth-card {
  width: 90%;
  max-width: 320px; /* 💡 diperkecil dari 360px */
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px; /* 💡 dikurangi dari 26px */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

/* Tablet view */
@media (max-width: 768px) {
  .auth-card {
    width: 85%;
    max-width: 300px;
    padding: 18px;
  }
}

/* Mobile view */
@media (max-width: 480px) {
  .auth-page {
    padding: 14px;
  }

  .auth-card {
    width: 90%;
    max-width: 280px; /* 💡 tampilan HP kecil */
    padding: 16px;
    border-radius: 10px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.05);
  }
}
</style>