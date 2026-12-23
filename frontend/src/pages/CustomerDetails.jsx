
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import customerService from "../services/customerService"
import transactionService from "../services/transactionService"
import PageHeader from "../components/PageHeader"
import Button from "../components/Button"

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function CustomerDetails() {
  const { id } = useParams()

  const [customer, setCustomer] = useState(null)
  const [ledger, setLedger] = useState([])
  const [loading, setLoading] = useState(true)

  const [type, setType] = useState("ALL")
  const [ledgerPage, setLedgerPage] = useState(1)
  const [ledgerCount, setLedgerCount] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  const [action, setAction] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")

  const [showEditForm, setShowEditForm] = useState(false)
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
  })

  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [updatingCustomer, setUpdatingCustomer] = useState(false)
  const [success, setSuccess] = useState("")

  async function loadData() {
    setLoading(true)
    setError("")

    try {
      const [customerResponse, ledgerResponse] = await Promise.all([
        customerService.getOne(id),
        transactionService.getLedger({
          account: "Customer",
          account_id: id,
          type,
          page: ledgerPage,
        }),
      ])

      setCustomer(customerResponse.data)

      const data = ledgerResponse.data

      setLedger(data.results || [])
      setLedgerCount(data.count || 0)
      setHasNext(Boolean(data.next))
      setHasPrevious(Boolean(data.previous))
    } catch (err) {
      console.error("Customer details loading error:", err)
      setError("Unable to load customer information.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id, type, ledgerPage])

  function openEditForm() {
    setEditForm({
      name: customer.name || "",
      phone: customer.phone || "",
      address: customer.address || "",
      notes: customer.notes || "",
    })

    setShowEditForm(true)
    setAction("")
    setError("")
    setSuccess("")
  }

  function handleEditChange(event) {
    const { name, value } = event.target

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function saveCustomerDetails(event) {
    event.preventDefault()
    setUpdatingCustomer(true)
    setError("")
    setSuccess("")

    try {
      await customerService.update(id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        address: editForm.address.trim(),
        notes: editForm.notes.trim(),
      })

      setShowEditForm(false)
      setSuccess("Customer details updated successfully.")
      await loadData()
    } catch (err) {
      const data = err.response?.data

      setError(
        data?.name?.[0] ||
        data?.detail ||
        "Unable to update customer details."
      )
    } finally {
      setUpdatingCustomer(false)
    }
  }

  async function toggleCustomerStatus() {
    if (!customer) return

    const nextStatus = !customer.is_active

    const message = nextStatus
      ? `Activate ${customer.name}?`
      : `Deactivate ${customer.name}? They will no longer be available for new transactions. Their existing ledger and balance will be preserved.`

    if (!window.confirm(message)) return

    setUpdatingCustomer(true)
    setError("")
    setSuccess("")

    try {
      await customerService.update(id, {
        is_active: nextStatus,
      })

      setSuccess(
        nextStatus
          ? "Customer activated successfully."
          : "Customer deactivated successfully."
      )

      setAction("")
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update customer status."
      )
    } finally {
      setUpdatingCustomer(false)
    }
  }

  async function submitTransaction(event) {
    event.preventDefault()

    if (!customer.is_active) {
      setError("This customer is inactive. Activate the customer before recording transactions.")
      return
    }

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount.")
      return
    }

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        customer_id: Number(id),
        amount,
        description: description.trim(),
      }

      if (action === "credit") {
        await transactionService.credit(payload)
      } else if (action === "repayment") {
        await transactionService.repayment(payload)
      }

      setAction("")
      setAmount("")
      setDescription("")
      setSuccess("Transaction saved successfully.")

      if (ledgerPage !== 1) {
        setLedgerPage(1)
      } else {
        await loadData()
      }
    } catch (err) {
      console.error("Transaction submission error:", err)

      const data = err.response?.data

      setError(
        data?.amount?.[0] ||
        data?.detail ||
        data?.customer_id?.[0] ||
        "Unable to save transaction. Please check the amount and balance."
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading && !customer) {
    return <p className="text-sm text-gray-500">Loading customer...</p>
  }

  if (!customer) {
    return (
      <p className="text-sm text-red-700">
        {error || "Customer not found."}
      </p>
    )
  }

  return (
    <>
      <PageHeader
        title={customer.name}
        description={`Customer account · ${customer.phone || "No phone number"}`}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openEditForm}
              className="rounded-md border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit customer
            </button>

            <button
              type="button"
              disabled={updatingCustomer}
              onClick={toggleCustomerStatus}
              className={`rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                customer.is_active
                  ? "bg-red-700 hover:bg-red-800"
                  : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {updatingCustomer
                ? "Updating..."
                : customer.is_active
                  ? "Deactivate"
                  : "Activate"}
            </button>

            {customer.is_active && (
              <>
                <Button
                  className="w-auto"
                  onClick={() => {
                    setError("")
                    setSuccess("")
                    setAction("credit")
                    setShowEditForm(false)
                  }}
                >
                  Add credit
                </Button>

                <Button
                  className="w-auto bg-emerald-700 hover:bg-emerald-800"
                  onClick={() => {
                    setError("")
                    setSuccess("")
                    setAction("repayment")
                    setShowEditForm(false)
                  }}
                >
                  Record repayment
                </Button>
              </>
            )}
          </div>
        }
      />

      {error && (
        <p className="mb-4 text-sm text-red-700">{error}</p>
      )}

      {success && (
        <p className="mb-4 text-sm text-emerald-700">{success}</p>
      )}

      {!customer.is_active && (
        <div className="mb-5 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This customer is inactive. New transactions are disabled. Existing records and balances are preserved.
        </div>
      )}

      {showEditForm && (
        <form
          onSubmit={saveCustomerDetails}
          className="mb-6 border border-[#E5E7EB] bg-white p-5"
        >
          <h2 className="mb-4 text-sm font-semibold">Edit customer details</h2>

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
                  value={editForm[name]}
                  onChange={handleEditChange}
                  className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 outline-none focus:border-gray-500"
                />
              </label>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              type="submit"
              disabled={updatingCustomer}
              className="w-auto"
            >
              {updatingCustomer ? "Saving..." : "Save changes"}
            </Button>

            <button
              type="button"
              onClick={() => setShowEditForm(false)}
              disabled={updatingCustomer}
              className="rounded-md border border-[#D1D5DB] px-4 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 border border-[#E5E7EB] bg-white p-5">
        <p className="text-sm text-gray-500">Outstanding balance</p>

        <p className="mt-2 text-3xl font-semibold text-red-700">
          {money(customer.outstanding_balance)}
        </p>

        <p className="mt-2 text-xs text-gray-400">
          {customer.address || "No address recorded"}
        </p>

        {customer.notes && (
          <p className="mt-3 text-sm text-gray-600">{customer.notes}</p>
        )}
      </div>

      {action && customer.is_active && (
        <form
          onSubmit={submitTransaction}
          className="mb-6 border border-[#E5E7EB] bg-white p-5"
        >
          <h2 className="mb-4 text-sm font-semibold">
            {action === "credit"
              ? "Record customer credit"
              : "Record repayment"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm text-gray-700">
              Amount (NPR)
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 outline-none focus:border-gray-500"
              />
            </label>

            <label className="text-sm text-gray-700">
              Description
              <input
                type="text"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional description"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 outline-none focus:border-gray-500"
              />
            </label>
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              type="submit"
              disabled={saving}
              className="w-auto"
            >
              {saving ? "Saving..." : "Save transaction"}
            </Button>

            <button
              type="button"
              onClick={() => {
                setAction("")
                setError("")
              }}
              className="rounded-md border border-[#D1D5DB] px-4 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] p-4">
          <div>
            <h2 className="text-sm font-semibold">Customer ledger</h2>
            <p className="mt-1 text-xs text-gray-500">
              {ledgerCount} transaction{ledgerCount === 1 ? "" : "s"}
            </p>
          </div>

          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value)
              setLedgerPage(1)
            }}
            className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm"
          >
            <option value="ALL">All transactions</option>
            <option value="CREDIT">Credit</option>
            <option value="REPAYMENT">Repayment</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] text-xs text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {ledger.map((item) => (
                <tr key={`${item.account_type}-${item.id}`}>
                  <td className="px-5 py-3 text-gray-500">
                    {new Date(item.transaction_date).toLocaleDateString()}
                  </td>

                  <td className="px-5 py-3 text-gray-700">
                    {item.description || "—"}
                  </td>

                  <td className="px-5 py-3 text-gray-700">
                    {item.transaction_type}
                  </td>

                  <td
                    className={`px-5 py-3 text-right font-medium ${
                      item.transaction_type === "CREDIT"
                        ? "text-red-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {money(item.amount)}
                  </td>
                </tr>
              ))}

              {!loading && ledger.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-gray-500">
                    No transactions found.
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-gray-500">
                    Loading transactions...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E5E7EB] px-5 py-3">
          <button
            type="button"
            disabled={!hasPrevious || loading}
            onClick={() => setLedgerPage((page) => Math.max(1, page - 1))}
            className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs text-gray-500">
            Page {ledgerPage}
          </span>

          <button
            type="button"
            disabled={!hasNext || loading}
            onClick={() => setLedgerPage((page) => page + 1)}
            className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </section>
    </>
  )
}

export default CustomerDetails
