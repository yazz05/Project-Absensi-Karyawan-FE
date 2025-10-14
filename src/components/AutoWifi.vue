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


// --- fungsi bantu: ambil atau register device ---
async function getOrRegisterDevice() {
  let id = localStorage.getItem('device_id')

  if (!id) {
    try {
      const { data } = await api.post(
        '/devices',
        { label: 'Auto WiFi Device' },
        { headers: { Authorization: 'Bearer ${token}' } }
      )
      id = data.device_id
      localStorage.setItem('device_id', id)
    } catch (err) {
      console.error('Gagal register device:', err)
      throw new Error(err.response?.data?.msg || 'Device registration failed')
    }
  }

  return id
}

async function runAutoWifi() {
  loading.value = true

  try {
    // 🔑 ambil atau register device
    const deviceId = await getOrRegisterDevice()

    // cek status absensi hari ini
    const { data: today } = await api.get('/attendance/wifi/today', {
      headers: { Authorization: 'Bearer ${token}' }
    })

    if (!today.absen) {
      // belum check-in → lakukan checkin wifi
      const res = await api.post(
        '/attendance/wifi/checkin',
        {},
        {
          headers: {
            Authorization: 'Bearer ${token}',
            'X-Device-Id': deviceId
          }
        }
      )
      alert('✅ Auto WiFi Check-in berhasil!\nIP: ' + (res.data.ip || '-'))

    } else if (today.data?.checkin_at && !today.data?.checkout_at) {
      // sudah checkin tapi belum checkout → lakukan checkout wifi
      const res = await api.post(
        '/attendance/wifi/checkout',
        { device_id: deviceId },
        {
          headers: { Authorization: 'Bearer ${token}' }
        }
      )
      alert('🚪 Auto WiFi Check-out berhasil!\nJam: ' + res.data.checkout_at)

    } else {
      alert('✔ Hari ini absensi sudah lengkap (check-in & check-out)')
    }

    // 🔄 setelah aksi berhasil, trigger refresh ke parent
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