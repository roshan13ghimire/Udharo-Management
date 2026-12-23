import api from "./api"

const authService = {
  async login(username, password) {
    const response = await api.post("/token/", {
      username,
      password,
    })

    const { access, refresh } = response.data

    localStorage.setItem("accessToken", access)
    localStorage.setItem("refreshToken", refresh)

    return response.data
  },

  logout() {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem("accessToken"))
  },
}

export default authService