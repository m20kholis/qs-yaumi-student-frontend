import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const api = axios.create({
  baseURL: 'https://qs-yaumi.gelis.app/api/student',
})

api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    const isLoginRequest = error.config?.url?.includes('/login')
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      const auth = useAuthStore()
      auth.logout()
    }
    return Promise.reject(error)
  }
)


export default api