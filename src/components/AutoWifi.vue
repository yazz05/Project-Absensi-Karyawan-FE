<template>
  <button class="btn btn-wifi" @click="runAutoWifi" :disabled="loading">
    <i class="fas fa-wifi"></i>
    {{ loading ? 'Memproses...' : 'Auto WiFi' }}
  </button>
</template>

<script setup>
import { ref } from 'vue'
import api from '@/services/api'

const emit = defineEmits(['done'])
const loading = ref(false)

const token = localStorage.getItem('token')

// --- fungsi bantu: hanya ambil device, tanpa auto-register ---
async function getOrRegisterDevice() {
  const id = localStorage.getItem('device_id')

  if (!id) {
    alert('❗ Device belum terdaftar. Silakan hubungi admin atau lakukan registrasi manual.')
    throw new Error('Device belum terdaftar')
  }

  return id
}

// --- fungsi utama ---
async function runAutoWifi() {
  loading.value = true

  try {
    const deviceId = await getOrRegisterDevice()

    const { data: today } = await api.get('/attendance/wifi/today', {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (!today.absen) {
      // belum check-in
      const res = await api.post(
        '/attendance/wifi/checkin',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Device-Id': deviceId
          }
        }
      )
      alert('✅ Auto WiFi Check-in berhasil!\nIP: ' + (res.data.ip || '-'))
    } else if (today.data?.checkin_at && !today.data?.checkout_at) {
      // sudah checkin tapi belum checkout
      const res = await api.post(
        '/attendance/wifi/checkout',
        { device_id: deviceId },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      alert('🚪 Auto WiFi Check-out berhasil!\nJam: ' + res.data.checkout_at)
    } else {
      alert('✔ Hari ini absensi sudah lengkap (check-in & check-out)')
    }

    emit('done')
  } catch (err) {
    console.error('Auto WiFi error:', err)
    alert(err.response?.data?.msg || err.message || 'Auto WiFi gagal!')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.btn-wifi {
  background: #7c3aed;
}
.btn-wifi:disabled {
  opacity: .65;
  cursor: not-allowed;
}
</style>
