
import api from "./api"

const accountService = {
  async getAll() {
    const response = await api.get("/accounts/")
    const data = response.data

    return Array.isArray(data) ? data : data.results || []
  },

  async getCurrentUser() {
    const response = await api.get("/accounts/me/")
    return response.data
  },

  async create(memberData) {
    const response = await api.post("/accounts/", memberData)
    return response.data
  },
}

export default accountService
