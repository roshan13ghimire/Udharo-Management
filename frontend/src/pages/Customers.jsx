
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Plus, Search, ChevronLeft, ChevronRight } from "lucide-react"
import customerService from "../services/customerService"
import PageHeader from "../components/PageHeader"
import Button from "../components/Button"

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  notes: "",
}

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function Customers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)

  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const pageSize = 25
  const totalPages = Math.max(1, Math.ceil(count / pageSize))

  useEffect(() => {
    let cancelled = false

    const timer = setTimeout(async () => {
      setLoading(true)

      try {
        const response = await customerService.getAll({
          search: search.trim(),
          page,
          page_size: pageSize,
        })

        if (cancelled) return

        const data = response.data

        setCustomers(
          Array.isArray(data) ? data : data.results || []
        )

        setCount(
          Array.isArray(data) ? data.length : data.count || 0
        )

        setError("")
      } catch (err) {
        if (!cancelled) {
          setError("Unable to load customers.")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search, page, reloadKey])

  function startCreate() {
    setEditingCustomer(null)
    setForm(emptyForm)
    setShowForm(true)
    setError("")
    setSuccess("")
  }

  function startEdit(customer) {
    setEditingCustomer(customer)
    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      address: customer.address || "",
      notes: customer.notes || "",
    })
    setShowForm(true)
    setError("")
    setSuccess("")
  }

  function closeForm() {
    setShowForm(false)
    setEditingCustomer(null)
    setForm(emptyForm)
    setError("")
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setSuccess("")

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    }

    try {
      if (editingCustomer) {
        await customerService.update(editingCustomer.id, payload)
        setSuccess("Customer details updated successfully.")
      } else {
        await customerService.create(payload)
        setSuccess("Customer created successfully.")
      }

      closeForm()
      setPage(1)
      setReloadKey((value) => value + 1)
    } catch (err) {
      const data = err.response?.data

      setError(
        data?.name?.[0] ||
        data?.detail ||
        "Unable to save customer details."
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleCustomerStatus(customer) {
    const nextStatus = !customer.is_active

    const message = nextStatus
      ? `Activate ${customer.name}?`
      : `Deactivate ${customer.name}? They will no longer be available for new transactions. Their existing ledger and balance will be preserved.`

    if (!window.confirm(message)) return

    setError("")
    setSuccess("")

    try {
      await customerService.update(customer.id, {
        is_active: nextStatus,
      })

      setSuccess(
        nextStatus
          ? "Customer activated successfully."
          : "Customer deactivated successfully."
      )

      setReloadKey((value) => value + 1)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update customer status."
      )
    }
  }

  function handleSearchChange(event) {
    setSearch(event.target.value)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage customer accounts and outstanding balances."
        action={
          <Button onClick={startCreate} className="w-auto gap-2">
            <Plus size={16} />
            Add customer
          </Button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 border border-[#E5E7EB] bg-white p-5"
        >
          <h2 className="mb-4 text-sm font-semibold">
            {editingCustomer ? "Edit customer" : "New customer"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["name", "Customer name", true],
              ["phone", "Phone number", false],
              ["address", "Address", false],
              ["notes", "Notes", false],
            ].map(([name, label, required]) => (
              <label key={name} className="text-sm text-gray-700">
                {label}
                <input
                  name={name}
                  required={required}
                  value={form[name]}
                  onChange={handleChange}
                  className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 outline-none focus:border-slate-500"
                />
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="submit" disabled={saving} className="w-auto">
              {saving
                ? "Saving..."
                : editingCustomer
                  ? "Save changes"
                  : "Save customer"}
            </Button>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-md border border-[#D1D5DB] px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="mb-4 text-sm text-red-700">{error}</p>
      )}

      {success && (
        <p className="mb-4 text-sm text-emerald-700">{success}</p>
      )}

      <div className="mb-4 flex max-w-md items-center gap-2 border border-[#D1D5DB] bg-white px-3">
        <Search size={17} className="text-gray-400" />
        <input
          value={search}
          onChange={handleSearchChange}
          placeholder="Search customers by name or phone..."
          className="w-full py-2.5 text-sm outline-none"
        />
      </div>

      <div className="overflow-x-auto border border-[#E5E7EB] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F9FAFB] text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Outstanding</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5E7EB]">
            {!loading && customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50">
                <td className="px-5 py-3">
                  <Link
                    to={`/customers/${customer.id}`}
                    className="font-medium text-gray-900 hover:underline"
                  >
                    {customer.name}
                  </Link>
                </td>

                <td className="px-5 py-3 text-gray-600">
                  {customer.phone || "—"}
                </td>

                <td className="px-5 py-3">
                  <span className={
                    customer.is_active
                      ? "text-emerald-700"
                      : "text-gray-400"
                  }>
                    {customer.is_active ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-3 text-right font-medium text-red-700">
                  {money(customer.outstanding_balance)}
                </td>

                <td className="px-5 py-3">
                  <div className="flex justify-end gap-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => startEdit(customer)}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCustomerStatus(customer)}
                      className={`text-xs font-medium hover:underline ${
                        customer.is_active
                          ? "text-red-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {customer.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {loading && (
              <tr>
                <td colSpan="5" className="px-5 py-8 text-center text-gray-500">
                  Loading customers...
                </td>
              </tr>
            )}

            {!loading && customers.length === 0 && (
              <tr>
                <td colSpan="5" className="px-5 py-8 text-center text-gray-500">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          {count === 0
            ? "No customers"
            : `Showing ${(page - 1) * pageSize + 1}–${Math.min(
                page * pageSize,
                count
              )} of ${count} customers`}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="flex items-center gap-1 rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((value) => value + 1)}
            className="flex items-center gap-1 rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  )
}

export default Customers
