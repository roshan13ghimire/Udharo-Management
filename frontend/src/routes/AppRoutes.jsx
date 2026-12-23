import { Navigate, Route, Routes } from "react-router-dom"

import Login from "../pages/Login"
import Dashboard from "../pages/Dashboard"
import Customers from "../pages/Customers"
import CustomerDetails from "../pages/CustomerDetails"
import Suppliers from "../pages/Suppliers"
import SupplierDetails from "../pages/SupplierDetails"
import Transactions from "../pages/Transactions"
import Reports from "../pages/Reports"
import Settings from "../pages/Settings"

import ProtectedRoute from "../components/ProtectedRoute"
import MainLayout from "../templates/MainLayout"
import { useAuth } from "../context/AuthContext"

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/:id" element={<CustomerDetails />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/suppliers/:id" element={<SupplierDetails />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
    </Routes>
  )
}

export default AppRoutes