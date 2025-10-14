<template>
  <form class="form" novalidate @submit.prevent="handleLogin">
    <h2 class="title">Login</h2>
    <p class="subtitle">Please login to continue to your account.</p>

    <!-- Email -->
    <div class="form-group">
      <label class="label" for="email">Email</label>
      <div class="input-wrapper">
        <input
          class="input"
          type="email"
          id="email"
          v-model.trim="loginData.email"
          placeholder="your@example.com"
          autocomplete="email"
          :class="{ invalid: touched.email && !isEmailValid }"
          @blur="touched.email = true"
          required
        />
      </div>
      <small class="error" v-if="touched.email && !isEmailValid">
        Please enter a valid email address.
      </small>
    </div>

    <!-- NIP -->
    <div class="form-group">
      <label class="label" for="nip">NIP</label>
      <div class="input-wrapper">
        <input
          class="input"
          :type="showNip ? 'text' : 'password'"
          id="nip"
          v-model.trim="loginData.nip"
          placeholder="NIP"
          autocomplete="username"
          :class="{ invalid: touched.nip && !isNipValid }"
          @blur="touched.nip = true"
          required
        />
        <button type="button" class="toggle-visibility" @click="showNip = !showNip">
          👁️
        </button>
      </div>
      <small class="error" v-if="touched.nip && !isNipValid">
        NIP is required.
      </small>
    </div>

    <!-- Password -->
    <div class="form-group">
      <label class="label" for="password">Password</label>
      <div class="input-wrapper">
        <input
          class="input"
          :type="showPassword ? 'text' : 'password'"
          id="password"
          v-model.trim="loginData.password"
          placeholder="Password"
          autocomplete="current-password"
          :class="{ invalid: touched.password && !isPasswordValid }"
          @blur="touched.password = true"
          required
        />
        <button type="button" class="toggle-visibility" @click="showPassword = !showPassword">
          👁️
        </button>
      </div>
      <small class="error" v-if="touched.password && !isPasswordValid">
        Password must be at least 6 characters.
      </small>
    </div>

    <!-- Keep me logged in -->
    <div class="checkbox-row">
      <label class="checkbox">
        <input type="checkbox" v-model="loginData.keepLoggedIn" />
        <span>Keep me logged in</span>
      </label>
    </div>

    <!-- Submit Button -->
    <button type="submit" class="btn" :disabled="loading || !formValid">
      {{ loading ? 'Signing in…' : 'Login' }}
    </button>

    <!-- Link ke Register -->
    <p class="switch-form">
      Don't have an account?
      <RouterLink to="/register">Register here</RouterLink>
    </p>
  </form>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import axios from 'axios'

// Emit event loginSuccess ke parent jika diperlukan
const emit = defineEmits(['loginSuccess'])

// State control
const showPassword = ref(false)
const showNip = ref(false)
const loading = ref(false)

// Data login
const loginData = reactive({
  email: '',
  nip: '',
  password: '',
  keepLoggedIn: false,
})

// Touched states
const touched = reactive({ email: false, nip: false, password: false })

// Validasi
const isEmailValid = computed(() => /\S+@\S+\.\S+/.test(loginData.email))
const isNipValid = computed(() => loginData.nip.trim().length > 0)
const isPasswordValid = computed(() => loginData.password.length >= 6)
const formValid = computed(() => isEmailValid.value && isNipValid.value && isPasswordValid.value)

// Fungsi login
const handleLogin = async () => {
  touched.email = true
  touched.nip = true
  touched.password = true

  if (!formValid.value) return

  loading.value = true
  try {
    const res = await axios.post('http://192.168.1.14:5000/auth/login', loginData)

    if (res.status === 200) {
      const token = res.data?.access_token
      const user = res.data?.user

      if (token && user) {
        // Simpan token dan user
        localStorage.setItem('access_token', token)
        localStorage.setItem('user', JSON.stringify(user))

        // Redirect otomatis berdasarkan role
        if (user.role.toLowerCase() === 'admin' || user.role.toLowerCase() === 'hrd') {
          window.location.href = '/admin'
        } else {
          window.location.href = '/karyawan'
        }
        

        // Jika parent butuh emit event
        emit('loginSuccess', user)
      } else {
        alert('Invalid login response.')
      }
    } else {
      alert('Login failed. Please check your credentials.')
    }
  } catch (e) {
    console.error('Login error:', e)
    alert(e?.response?.data?.msg || 'Login failed. Please check your credentials.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* FIX overflow/offside */
*, *::before, *::after { box-sizing: border-box; }

/* Layout dasar */
.form { display: flex; flex-direction: column; gap: 14px; width: 100%; }
.title { margin: 0; font-size: 24px; line-height: 1.2; }
.subtitle { margin: 0 0 6px; color: #6b7280; font-size: 14px; }

/* Field */
.form-group { display: flex; flex-direction: column; gap: 6px; }
.label { font-weight: 600; color: #111827; font-size: 14px; }

.input-wrapper { position: relative; display: flex; align-items: center; width: 100%; }
.input {
  display: block;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  background: #fff;
  outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.input:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,.15); }
.input.invalid { border-color: #ef4444; box-shadow: 0 0 0 3px rgba(239,68,68,.15); }
.input-wrapper .input { padding-right: 40px; }

.toggle-visibility {
  position: absolute; right: 8px;
  background: transparent; border: 0; cursor: pointer;
  width: 28px; height: 28px; display: grid; place-items: center;
  color: #6b7280;
}
.toggle-visibility:hover { color: #374151; }

/* Checkbox */
.checkbox-row { display: flex; align-items: center; }
.checkbox { display: inline-flex; align-items: center; gap: 8px; color: #374151; font-size: 14px; }
.checkbox input { width: 16px; height: 16px; }

/* Error text */
.error { color: #ef4444; font-size: 12px; line-height: 1.2; }

/* Button */
.btn {
  width: 100%;
  padding: 11px 12px;
  background: #7c3aed;
  color: #fff;
  border: 0;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: filter .15s, opacity .15s;
}
.btn:hover { filter: brightness(1.05); }
.btn:disabled { opacity: .6; cursor: not-allowed; }

/* Footer link */
.switch-form { text-align: center; margin-top: 4px; font-size: 14px; color: #6b7280; }
.switch-form a { color: #7c3aed; text-decoration: none; font-weight: 600; }
.switch-form a:hover { text-decoration: underline; }

/* Responsif kecil */
@media (max-width: 420px) {
  .title { font-size: 22px; }
  .input, .btn { font-size: 14px; }
}
</style>
