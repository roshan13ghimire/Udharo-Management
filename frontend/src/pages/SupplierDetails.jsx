
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import supplierService from "../services/supplierService"
import transactionService from "../services/transactionService"
import PageHeader from "../components/PageHeader"
import Button from "../components/Button"

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function SupplierDetails() {
  const { id } = useParams()

  const [supplier, setSupplier] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  const [ledgerPage, setLedgerPage] = useState(1)
  const [ledgerCount, setLedgerCount] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  const [action, setAction] = useState("")
  const [purchaseAmount, setPurchaseAmount] = useState("")
  const [amountPaid, setAmountPaid] = useState("0")
  const [paymentAmount, setPaymentAmount] = useState("")
  const [description, setDescription] = useState("")

  const [showEditForm, setShowEditForm] = useState(false)
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    address: "",
    notes: "",
  })

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [saving, setSaving] = useState(false)
  const [updatingSupplier, setUpdatingSupplier] = useState(false)

  async function loadData() {
    setLoading(true)
    setError("")

    try {
      const [supplierResponse, transactionResponse] = await Promise.all([
        supplierService.getOne(id),
        transactionService.getLedger({
          account: "Supplier",
          account_id: id,
          type: "ALL",
          page: ledgerPage,
        }),
      ])

      setSupplier(supplierResponse.data)

      const data = transactionResponse.data

      setTransactions(data.results || [])
      setLedgerCount(data.count || 0)
      setHasNext(Boolean(data.next))
      setHasPrevious(Boolean(data.previous))
    } catch (err) {
      console.error("Supplier details loading error:", err)
      setError("Unable to load supplier information.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id, ledgerPage])

  function openEditForm() {
    setEditForm({
      name: supplier.name || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      notes: supplier.notes || "",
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

  async function saveSupplierDetails(event) {
    event.preventDefault()
    setUpdatingSupplier(true)
    setError("")
    setSuccess("")

    try {
      await supplierService.update(id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        address: editForm.address.trim(),
        notes: editForm.notes.trim(),
      })

      setShowEditForm(false)
      setSuccess("Supplier details updated successfully.")
      await loadData()
    } catch (err) {
      const data = err.response?.data

      setError(
        data?.name?.[0] ||
        data?.detail ||
        "Unable to update supplier details."
      )
    } finally {
      setUpdatingSupplier(false)
    }
  }

  async function toggleSupplierStatus() {
    if (!supplier) return

    const nextStatus = !supplier.is_active

    const message = nextStatus
      ? `Activate ${supplier.name}?`
      : `Deactivate ${supplier.name}? New purchases and payments will be disabled. Existing transaction history and balances will be preserved.`

    if (!window.confirm(message)) return

    setUpdatingSupplier(true)
    setError("")
    setSuccess("")

    try {
      await supplierService.update(id, {
        is_active: nextStatus,
      })

      setAction("")
      setSuccess(
        nextStatus
          ? "Supplier activated successfully."
          : "Supplier deactivated successfully."
      )

      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update supplier status."
      )
    } finally {
      setUpdatingSupplier(false)
    }
  }

  async function submitPurchase(event) {
    event.preventDefault()

    if (!supplier.is_active) {
      setError("This supplier is inactive. Activate the supplier before recording a purchase.")
      return
    }

    if (Number(purchaseAmount) <= 0) {
      setError("Purchase amount must be greater than zero.")
      return
    }

    if (Number(amountPaid) < 0) {
      setError("Amount paid cannot be negative.")
      return
    }

    if (Number(amountPaid) > Number(purchaseAmount)) {
      setError("Immediate payment cannot exceed the purchase amount.")
      return
    }

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      await supplierService.purchase({
        supplier_id: Number(id),
        purchase_amount: purchaseAmount,
        amount_paid: amountPaid || "0",
        description: description.trim(),
      })

      setAction("")
      setPurchaseAmount("")
      setAmountPaid("0")
      setDescription("")
      setSuccess("Purchase recorded successfully.")

      if (ledgerPage !== 1) {
        setLedgerPage(1)
      } else {
        await loadData()
      }
    } catch (err) {
      console.error("Supplier purchase error:", err)

      const data = err.response?.data

      setError(
        data?.detail ||
        data?.purchase_amount?.[0] ||
        data?.amount_paid?.[0] ||
        "Unable to record purchase."
      )
    } finally {
      setSaving(false)
    }
  }

  async function submitPayment(event) {
    event.preventDefault()

    if (!supplier.is_active) {
      setError("This supplier is inactive. Activate the supplier before recording a payment.")
      return
    }

    if (Number(paymentAmount) <= 0) {
      setError("Payment amount must be greater than zero.")
      return
    }

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      await supplierService.payment({
        supplier_id: Number(id),
        amount: paymentAmount,
        description: description.trim(),
      })

      setAction("")
      setPaymentAmount("")
      setDescription("")
      setSuccess("Payment recorded successfully.")

      if (ledgerPage !== 1) {
        setLedgerPage(1)
      } else {
        await loadData()
      }
    } catch (err) {
      console.error("Supplier payment error:", err)

      const data = err.response?.data

      setError(
        data?.detail ||
        data?.amount?.[0] ||
        "Unable to record payment."
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading && !supplier) {
    return <p className="text-sm text-gray-500">Loading supplier...</p>
  }

  if (!supplier) {
    return (
      <p className="text-sm text-red-700">
        {error || "Supplier not found."}
      </p>
    )
  }

  return (
    <>
      <PageHeader
        title={supplier.name}
        description={`Supplier account · ${supplier.phone || "No phone number"}`}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openEditForm}
              className="rounded-md border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Edit supplier
            </button>

            <button
              type="button"
              disabled={updatingSupplier}
              onClick={toggleSupplierStatus}
              className={`rounded-md px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                supplier.is_active
                  ? "bg-red-700 hover:bg-red-800"
                  : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {updatingSupplier
                ? "Updating..."
                : supplier.is_active
                  ? "Deactivate"
                  : "Activate"}
            </button>

            {supplier.is_active && (
              <>
                <Button
                  className="w-auto"
                  onClick={() => {
                    setError("")
                    setSuccess("")
                    setShowEditForm(false)
                    setAction("purchase")
                  }}
                >
                  Record purchase
                </Button>

                <Button
                  className="w-auto bg-emerald-700 hover:bg-emerald-800"
                  onClick={() => {
                    setError("")
                    setSuccess("")
                    setShowEditForm(false)
                    setAction("payment")
                  }}
                >
                  Record payment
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

      {!supplier.is_active && (
        <div className="mb-5 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This supplier is inactive. New purchases and payments are disabled. Existing transactions and outstanding balances are preserved.
        </div>
      )}

      {showEditForm && (
        <form
          onSubmit={saveSupplierDetails}
          className="mb-6 border border-[#E5E7EB] bg-white p-5"
        >
          <h2 className="mb-4 text-sm font-semibold">
            Edit supplier details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["name", "Supplier name", true],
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
              disabled={updatingSupplier}
              className="w-auto"
            >
              {updatingSupplier ? "Saving..." : "Save changes"}
            </Button>

            <button
              type="button"
              onClick={() => setShowEditForm(false)}
              disabled={updatingSupplier}
              className="rounded-md border border-[#D1D5DB] px-4 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 border border-[#E5E7EB] bg-white p-5">
        <p className="text-sm text-gray-500">Outstanding payable</p>

        <p className="mt-2 text-3xl font-semibold text-red-700">
          {money(supplier.outstanding_balance)}
        </p>

        <p className="mt-2 text-xs text-gray-400">
          {supplier.address || "No address recorded"}
        </p>

        {supplier.notes && (
          <p className="mt-3 text-sm text-gray-600">{supplier.notes}</p>
        )}
      </div>

      {action && supplier.is_active && (
        <form
          onSubmit={
            action === "purchase"
              ? submitPurchase
              : submitPayment
          }
          className="mb-6 border border-[#E5E7EB] bg-white p-5"
        >
          <h2 className="mb-4 text-sm font-semibold">
            {action === "purchase"
              ? "Record purchase"
              : "Record supplier payment"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {action === "purchase" ? (
              <>
                <label className="text-sm text-gray-700">
                  Purchase amount
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={purchaseAmount}
                    onChange={(event) => setPurchaseAmount(event.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
                  />
                </label>

                <label className="text-sm text-gray-700">
                  Amount paid immediately
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={amountPaid}
                    onChange={(event) => setAmountPaid(event.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
                  />
                </label>
              </>
            ) : (
              <label className="text-sm text-gray-700">
                Payment amount
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
                />
              </label>
            )}

            <label className="text-sm text-gray-700">
              Description
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional description"
                className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
              />
            </label>
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              type="submit"
              disabled={saving}
              className="w-auto"
            >
              {saving ? "Saving..." : "Save"}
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

      <section className="overflow-x-auto border border-[#E5E7EB] bg-white">
        <div className="border-b border-[#E5E7EB] px-5 py-4">
          <h2 className="text-sm font-semibold">
            Supplier transactions
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {ledgerCount} transaction{ledgerCount === 1 ? "" : "s"}
          </p>
        </div>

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
            {transactions.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3 text-gray-500">
                  {new Date(item.transaction_date).toLocaleDateString()}
                </td>

                <td className="px-5 py-3">
                  {item.description || "—"}
                </td>

                <td className="px-5 py-3">
                  {item.transaction_type}
                </td>

                <td className="px-5 py-3 text-right font-medium">
                  {money(item.amount)}
                </td>
              </tr>
            ))}

            {!loading && transactions.length === 0 && (
              <tr>
                <td colSpan="4" className="px-5 py-8 text-center text-gray-500">
                  No supplier transactions found.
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

export default SupplierDetails
