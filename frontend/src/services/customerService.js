
import api from "./api"

const customerService = {
  getAll: (params = {}) => api.get("/customers/", { params }),
  getOne: (id) => api.get(`/customers/${id}/`),
  getBalance: (id) => api.get(`/customers/${id}/balance/`),
  create: (data) => api.post("/customers/", data),
  update: (id, data) => api.patch(`/customers/${id}/`, data),
}

export default customerService
