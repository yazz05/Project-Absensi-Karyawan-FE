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

    <!-- Role -->
    <div class="form-group">
      <label class="label" for="role">Role</label>
      <div class="input-wrapper">
        <select
          id="role"
          class="input"
          v-model="form.role"
          :class="{ invalid: touched.role && !isRoleValid }"
          @blur="touched.role = true"
          required
        >
          <option disabled value="">-- Pilih Role --</option>
          <option value="Pegawai">Pegawai</option>
          <option value="Admin">Admin</option>
        </select>
      </div>
      <small class="error" v-if="touched.role && !isRoleValid">
        Role harus dipilih.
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
        >👁️</button>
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
  </form>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import axios from 'axios'

const emit = defineEmits(['registerSuccess'])

const form = reactive({
  full_name: '',   // ✅ sesuaikan dengan backend
  role: '',
  email: '',
  username: '',
  no_tlp: '',
  password: ''
})
const touched = reactive({
  full_name: false,
  role: false,
  email: false,
  username: false,
  no_tlp: false,
  password: false
})
const showPass = ref(false)
const loading = ref(false)

/* Validations */
const isFullNameValid = computed(() => form.full_name.trim() !== '')
const isRoleValid = computed(() => !!form.role)
const isEmailValid = computed(() => /\S+@\S+\.\S+/.test(form.email))
const isUsernameValid = computed(() => form.username.length >= 3)
const isPhoneValid = computed(() => /^\d{10,15}$/.test(form.no_tlp))
const isPasswordValid = computed(() => form.password.length >= 6)

const formValid = computed(() =>
  isFullNameValid.value &&
  isRoleValid.value &&
  isEmailValid.value &&
  isUsernameValid.value &&
  isPhoneValid.value &&
  isPasswordValid.value
)

/* Submit */
const handleRegister = async () => {
  touched.full_name = touched.role = touched.email = touched.username = touched.no_tlp = touched.password = true
  if (!formValid.value) return

  loading.value = true
  try {
    await axios.post('http://192.168.1.14:5000/auth/register', {
      full_name: form.full_name,   // ✅ perbaikan
      role: form.role,
      email: form.email,
      username: form.username,
      no_tlp: form.no_tlp,
      password: form.password
    })
    // reset form
    form.full_name = form.role = form.email = form.username = form.no_tlp = form.password = ''
    Object.keys(touched).forEach(k => touched[k] = false)
    emit('registerSuccess')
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

.form{ display:flex; flex-direction:column; gap:14px; width:100%; }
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

@media (max-width:420px){
  .title{ font-size:22px; }
  .input, .btn{ font-size:14px; }
}
</style>
