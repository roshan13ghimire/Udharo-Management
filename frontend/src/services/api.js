import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Attach access token to authenticated requests.
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken")

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

// Refresh expired access tokens.
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((request) => {
    if (error) {
      request.reject(error)
    } else {
      request.resolve(token)
    }
  })

  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/token/") ||
      originalRequest.url?.includes("/token/refresh/")
    ) {
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem("refreshToken")

    if (!refreshToken) {
      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")
      window.location.href = "/login"
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const response = await axios.post(
        `${api.defaults.baseURL}/token/refresh/`,
        { refresh: refreshToken }
      )

      const newAccessToken = response.data.access

      localStorage.setItem("accessToken", newAccessToken)

      processQueue(null, newAccessToken)

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)

      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")

      window.location.href = "/login"

      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default api