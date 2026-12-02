import axios from "axios"

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

const api = axios.create({ baseURL: `${API_URL}/api` })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pws_token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function errorMessage(err) {
  return err?.response?.data?.message || err?.message || "Something went wrong"
}

export function imageUrl(path) {
  if (!path) return null
  return path.startsWith("http") ? path : `${API_URL}${path}`
}

export default api
