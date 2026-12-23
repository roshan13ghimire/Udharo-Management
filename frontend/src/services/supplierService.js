import api from "./api"

const supplierService = {
  getAll: (params = {}) => api.get("/suppliers/", { params }),
  getOne: (id) => api.get(`/suppliers/${id}/`),
  getBalance: (id) => api.get(`/suppliers/${id}/balance/`),
  getTransactions: (params = {}) =>
    api.get("/suppliers/transactions/", { params }),
  create: (data) => api.post("/suppliers/", data),
  update: (id, data) => api.patch(`/suppliers/${id}/`, data),
  purchase: (data) => api.post("/suppliers/purchase/", data),
  payment: (data) => api.post("/suppliers/payment/", data),
}

export default supplierService