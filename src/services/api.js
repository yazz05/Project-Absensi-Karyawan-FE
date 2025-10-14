// src/services/api.js
import axios from 'axios'
import process from 'process'

const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL,
})

// Interceptor untuk otomatis menambahkan Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') // sesuaikan dengan nama token yang Anda simpan
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
