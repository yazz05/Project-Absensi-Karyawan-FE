// ====================
// Vue App Entry Point
// ====================
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Global Styles & Assets
import '@fortawesome/fontawesome-free/css/all.css'

// ====================
// Create App Instance
// ====================
const app = createApp(App)

// ====================
// Global Error Handler
// (Agar error runtime tetap terlihat di console)
// ====================
app.config.errorHandler = (err, instance, info) => {
  console.group('%c[Vue Runtime Error]', 'color: red; font-weight: bold;')
  console.error('Error:', err)
  console.error('Component Instance:', instance)
  console.error('Info:', info)
  console.groupEnd()
}

// ====================
// Mount App
// ====================
app.use(router)
app.mount('#app')
