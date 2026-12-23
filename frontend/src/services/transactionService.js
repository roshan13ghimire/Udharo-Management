import api from "./api"

const transactionService = {
  getAll: (params = {}) => api.get("/transactions/", { params }),
  getLedger: (params = {}) => api.get("/transactions/ledger/", { params }),
  credit: (data) => api.post("/transactions/credit/", data),
  repayment: (data) => api.post("/transactions/repayment/", data),
}

export default transactionService