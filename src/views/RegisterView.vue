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
.auth-page{
  min-height:100vh;
  display:flex;justify-content:center;align-items:center;
  background:#f8f9fa;padding:24px;
}
.auth-card{
  width:100%;max-width:480px;
  background:#fff;border:1px solid #e5e7eb;border-radius:12px;
  padding:28px;box-shadow:0 10px 30px rgba(0,0,0,.08);
}
</style>
