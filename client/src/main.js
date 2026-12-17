import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index.js'
import { useOptionsStore } from './store/options.js'
import './assets/main.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
useOptionsStore()
  .load()
  .catch(() => {})
app.mount('#app')
