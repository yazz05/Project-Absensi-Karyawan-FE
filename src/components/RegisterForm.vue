<template>
  <form class="form" novalidate @submit.prevent="handleRegister">
    <h2 class="title">Register</h2>
    <p class="subtitle">Please create your account.</p>

    <!-- Full Name -->
    <div class="form-group">
      <label class="label" for="full_name">Nama Lengkap</label>
      <div class="input-wrapper">
      <input
        class="input"
        type="text"
        id="full_name"
        v-model.trim="form.full_name"
        placeholder="Nama Lengkap"
        autocomplete="name"
        :class="{ invalid: touched.full_name && !isFullNameValid }"
        @blur="touched.full_name = true"
        required
      />
      </div>
      <small class="error" v-if="touched.full_name && !isFullNameValid">
        Nama lengkap wajib diisi.
      </small>
    </div>

    <!-- Email -->
    <div class="form-group">
      <label class="label" for="email">Email</label>
      <div class="input-wrapper">
        <input
          class="input"
          type="email"
          id="email"
          v-model.trim="form.email"
          placeholder="you@example.com"
          autocomplete="email"
          :class="{ invalid: touched.email && !isEmailValid }"
          @blur="touched.email = true"
          required
        />
      </div>
      <small class="error" v-if="touched.email && !isEmailValid">
        Masukkan alamat email yang valid.
      </small>
    </div>

    <!-- Username -->
    <div class="form-group">
      <label class="label" for="username">Username</label>
      <div class="input-wrapper">
        <input
          class="input"
          type="text"
          id="username"
          v-model.trim="form.username"
          placeholder="Username"
          autocomplete="username"
          :class="{ invalid: touched.username && !isUsernameValid }"
          @blur="touched.username = true"
          required
        />
      </div>
      <small class="error" v-if="touched.username && !isUsernameValid">
        Username minimal 3 karakter.
      </small>
    </div>

    <!-- Nomor Telepon -->
    <div class="form-group">
      <label class="label" for="phone">Nomor Telepon</label>
      <div class="input-wrapper">
        <input
          class="input"
          type="tel"
          id="phone"
          v-model.trim="form.no_tlp"
          placeholder="08xxxxxxxxxx"
          autocomplete="tel"
          :class="{ invalid: touched.no_tlp && !isPhoneValid }"
          @blur="touched.no_tlp = true"
          required
        />
      </div>
      <small class="error" v-if="touched.no_tlp && !isPhoneValid">
        Nomor telepon 10–15 digit (angka saja).
      </small>
    </div>

    <!-- Password -->
    <div class="form-group">
      <label class="label" for="password">Password</label>
      <div class="input-wrapper">
        <input
          class="input"
          :type="showPass ? 'text' : 'password'"
          id="password"
          v-model.trim="form.password"
          placeholder="Create a Password"
          autocomplete="new-password"
          :class="{ invalid: touched.password && !isPasswordValid }"
          @blur="touched.password = true"
          required
        />
        <button
          type="button"
          class="toggle-visibility"
          :aria-pressed="showPass"
          aria-label="Toggle password visibility"
          @click="showPass = !showPass"
        ><i class="fa-regular fa-eye"></i></button>
      </div>
      <small class="error" v-if="touched.password && !isPasswordValid">
        Password minimal 6 karakter.
      </small>
    </div>

    <!-- Submit -->
    <button class="btn" type="submit" :disabled="loading || !formValid">
      {{ loading ? 'Registering…' : 'Register' }}
    </button>

    <p class="switch-form">
      Already have an account?
      <RouterLink to="/login">Login here</RouterLink>
    </p>

    <!-- Success Popup -->
    <div v-if="showSuccessPopup" class="popup-overlay">
      <div class="popup-content">
        <div class="popup-icon">✓</div>
        <h3 class="popup-title">Register Berhasil!</h3>
        <p class="popup-message">Ini adalah NIP anda untuk Login:</p>
        <div class="nip-display">
          {{ userNIP }}
        </div>
        <p class="popup-note">Simpan NIP ini dengan aman!</p>
        <button class="popup-btn" @click="closePopup">OK</button>
      </div>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import axios from 'axios'

const emit = defineEmits(['registerSuccess'])

const form = reactive({
  full_name: '',   // ✅ sesuaikan dengan backend
  email: '',
  username: '',
  no_tlp: '',
  password: ''
})
const touched = reactive({
  full_name: false,
  email: false,
  username: false,
  no_tlp: false,
  password: false
})
const showPass = ref(false)
const loading = ref(false)
const showSuccessPopup = ref(false)
const userNIP = ref('')

/* Validations */
const isFullNameValid = computed(() => form.full_name.trim() !== '')
const isEmailValid = computed(() => /\S+@\S+\.\S+/.test(form.email))
const isUsernameValid = computed(() => form.username.length >= 3)
const isPhoneValid = computed(() => /^\d{10,15}$/.test(form.no_tlp))
const isPasswordValid = computed(() => form.password.length >= 6)

const formValid = computed(() =>
  isFullNameValid.value &&
  isEmailValid.value &&
  isUsernameValid.value &&
  isPhoneValid.value &&
  isPasswordValid.value
)

/* Popup Functions */
const showSuccess = (nip) => {
  userNIP.value = nip
  showSuccessPopup.value = true
}

const closePopup = () => {
  showSuccessPopup.value = false
  // Reset form setelah popup ditutup
  form.full_name = ''
  form.email = ''
  form.username = ''
  form.no_tlp = ''
  form.password = ''
  Object.keys(touched).forEach(k => touched[k] = false)
  
  // Kirim event ke parent
  emit('registerSuccess')
}

/* Submit */
const handleRegister = async () => {
  touched.full_name = touched.email = touched.username = touched.no_tlp = touched.password = true
  if (!formValid.value) return

  loading.value = true
  try {
    const res = await axios.post('http://192.168.18.3:5000/auth/register', {
      full_name: form.full_name,
      email: form.email,
      username: form.username,
      no_tlp: form.no_tlp,
      password: form.password
    })

    // ✅ Tampilkan popup dengan NIP
    if (res.data.user && res.data.user.nip) {
      showSuccess(res.data.user.nip)
    } else {
      // Fallback jika struktur response berbeda
      showSuccess(res.data.msg.split('adalah ')[1] || 'N/A')
    }

  } catch (e) {
    console.error(e)
    alert(e?.response?.data?.msg || 'Register gagal. Coba lagi.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* konsistensi & fix overflow */
*, *::before, *::after { box-sizing: border-box; }

.form{ display:flex; flex-direction:column; gap:14px; width:100%; position:relative; }
.title{ margin:0; font-size:24px; line-height:1.2; }
.subtitle{ margin:0 0 6px; color:#6b7280; font-size:14px; }

.form-group{ display:flex; flex-direction:column; gap:6px; }
.label{ font-weight:600; color:#111827; font-size:14px; }

.input-wrapper{ position:relative; display:flex; align-items:center; width:100%; }
.input{
  display:block; width:100%; padding:10px 12px;
  border:1px solid #e5e7eb; border-radius:8px; background:#fff;
  font-size:14px; outline:none; transition:border-color .15s, box-shadow .15s;
}
.input:focus{ border-color:#7c3aed; box-shadow:0 0 0 3px rgba(124,58,237,.15); }
.input.invalid{ border-color:#ef4444; box-shadow:0 0 0 3px rgba(239,68,68,.15); }
.input-wrapper .input{ padding-right:40px; }

.toggle-visibility{
  position:absolute; right:8px;
  background:transparent; border:0; cursor:pointer;
  width:28px; height:28px; display:grid; place-items:center; color:#6b7280;
}
.toggle-visibility:hover{ color:#374151; }

.error{ color:#ef4444; font-size:12px; line-height:1.2; }

.btn{
  width:100%; padding:11px 12px; border:0; border-radius:8px;
  background:#7c3aed; color:#fff; font-weight:600; cursor:pointer; transition:.15s;
}
.btn:hover{ filter:brightness(1.05); }
.btn:disabled{ opacity:.6; cursor:not-allowed; }

.switch-form{ text-align:center; margin-top:4px; font-size:14px; color:#6b7280; }
.switch-form a{ color:#7c3aed; font-weight:600; text-decoration:none; }
.switch-form a:hover{ text-decoration:underline; }

/* Success Popup Styles */
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
}

.popup-content {
  background: white;
  padding: 30px;
  border-radius: 16px;
  text-align: center;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  animation: popup-appear 0.3s ease-out;
}

@keyframes popup-appear {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.popup-icon {
  width: 60px;
  height: 60px;
  background: #10b981;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: bold;
  margin: 0 auto 16px;
}

.popup-title {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 12px;
}

.popup-message {
  color: #6b7280;
  font-size: 16px;
  margin: 0 0 16px;
  line-height: 1.5;
}

.nip-display {
  background: #f3f4f6;
  border: 2px dashed #d1d5db;
  padding: 16px;
  border-radius: 8px;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin: 16px 0;
  letter-spacing: 1px;
  font-family: 'Courier New', monospace;
}

.popup-note {
  color: #ef4444;
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 20px;
}

.popup-btn {
  background: #7c3aed;
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
}

.popup-btn:hover {
  background: #6d28d9;
  transform: translateY(-1px);
}

@media (max-width:420px){
  .title{ font-size:22px; }
  .input, .btn{ font-size:14px; }
  
  .popup-content {
    padding: 24px 20px;
    margin: 10px;
  }
  
  .popup-icon {
    width: 50px;
    height: 50px;
    font-size: 24px;
  }
  
  .popup-title {
    font-size: 20px;
  }
  
  .nip-display {
    font-size: 18px;
    padding: 14px;
  }
}
</style>