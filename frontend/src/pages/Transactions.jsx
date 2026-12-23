
import { useEffect, useRef, useState } from "react"
import transactionService from "../services/transactionService"
import PageHeader from "../components/PageHeader"

const PAGE_SIZE = 25

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value) {
  if (!value) return "—"

  // Treat YYYY-MM-DD as a local calendar date, not a UTC timestamp.
  const dateOnly = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    ).toLocaleDateString()
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString()
}

function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [search, setSearch] = useState("")
  const [account, setAccount] = useState("ALL")
  const [type, setType] = useState("ALL")

  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const requestId = useRef(0)

  useEffect(() => {
    const currentRequestId = ++requestId.current

    async function loadTransactions() {
      setLoading(true)
      setError("")

      try {
        const response = await transactionService.getLedger({
          search: search.trim(),
          account,
          type,
          page,
        })

        // Ignore responses from older requests.
        if (currentRequestId !== requestId.current) return

        const data = response.data

        const results = Array.isArray(data)
          ? data
          : data?.results || []

        setTransactions(results)
        setTotalCount(
          Array.isArray(data)
            ? data.length
            : Number(data?.count || 0)
        )
      } catch (err) {
        if (currentRequestId !== requestId.current) return

        console.error("Transaction history error:", err)
        setTransactions([])
        setTotalCount(0)
        setError("Unable to load transaction history.")
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false)
        }
      }
    }

    const timeout = setTimeout(loadTransactions, 300)

    return () => {
      clearTimeout(timeout)
      requestId.current += 1
    }
  }, [search, account, type, page])

  function handleAccountChange(event) {
    setAccount(event.target.value)
    setPage(1)
  }

  function handleTypeChange(event) {
    setType(event.target.value)
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const firstRecord = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastRecord = Math.min(page * PAGE_SIZE, totalCount)

  return (
    <>
      <PageHeader
        title="Transactions"
        description="View customer and supplier financial activity."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Search account or description..."
          className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-500"
        />

        <select
          value={account}
          onChange={handleAccountChange}
          className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-sm"
        >
          <option value="ALL">All accounts</option>
          <option value="Customer">Customers</option>
          <option value="Supplier">Suppliers</option>
        </select>

        <select
          value={type}
          onChange={handleTypeChange}
          className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-sm"
        >
          <option value="ALL">All transaction types</option>
          <option value="CREDIT">Customer credit</option>
          <option value="REPAYMENT">Customer repayment</option>
          <option value="PURCHASE">Supplier purchase</option>
          <option value="PAYMENT">Supplier payment</option>
        </select>
      </div>

      {error && (
        <p className="mb-4 text-sm text-red-700">{error}</p>
      )}

      <div className="overflow-x-auto border border-[#E5E7EB] bg-white">
        {loading ? (
          <p className="p-5 text-sm text-gray-500">
            Loading transactions...
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] text-xs text-gray-500">
              <tr>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Account</th>
                <th className="px-5 py-3 font-medium">Account type</th>
                <th className="px-5 py-3 font-medium">Transaction</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">
                  Amount
                </th>
                <th className="px-5 py-3 font-medium">Recorded by</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {transactions.map((item) => (
                <tr key={`${item.account_type}-${item.id}`}>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-500">
                    {formatDate(item.transaction_date)}
                  </td>

                  <td className="px-5 py-3 font-medium text-gray-800">
                    {item.account_name}
                  </td>

                  <td className="px-5 py-3 text-gray-500">
                    {item.account_type}
                  </td>

                  <td className="px-5 py-3 text-gray-600">
                    {item.transaction_type}
                  </td>

                  <td className="whitespace-nowrap px-5 py-3 text-right font-medium">
                    {money(item.amount)}
                  </td>

                  <td className="px-5 py-3 text-gray-500">
                    {item.created_by_username || "—"}
                  </td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-8 text-center text-gray-500"
                  >
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-gray-500">
          Showing {firstRecord}–{lastRecord} of {totalCount} transactions
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs text-gray-600">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </>
  )
}

export default Transactions
