
import { useState } from "react"
import transactionService from "../services/transactionService"
import PageHeader from "../components/PageHeader"
import Button from "../components/Button"

function formatMoney(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value) {
  if (!value) return "—"

  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function Reports() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [account, setAccount] = useState("ALL")
  const [type, setType] = useState("ALL")

  const [report, setReport] = useState(null)
  const [page, setPage] = useState(1)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function generateReport(event, requestedPage = 1) {
    event?.preventDefault()

    if (startDate && endDate && startDate > endDate) {
      setError("End date cannot be earlier than start date.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await transactionService.getLedger({
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        account,
        type,
        page: requestedPage,
      })

      setReport(response.data)
      setPage(requestedPage)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate report."
      )
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  const rows = Array.isArray(report)
    ? report
    : report?.results || []

  const totalCount = report?.count ?? rows.length
  const pageSize = 25
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const firstRecord = totalCount === 0
    ? 0
    : (page - 1) * pageSize + 1

  const lastRecord = Math.min(page * pageSize, totalCount)

  return (
    <>
      <PageHeader
        title="Reports"
        description="Review financial activity for a selected period."
      />

      <form
        onSubmit={(event) => generateReport(event, 1)}
        className="mb-6 border border-[#E0E6EB] bg-white p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm text-[#465568]">
            Start date
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
            />
          </label>

          <label className="text-sm text-[#465568]">
            End date
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
            />
          </label>

          <label className="text-sm text-[#465568]">
            Account
            <select
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
            >
              <option value="ALL">All accounts</option>
              <option value="Customer">Customers</option>
              <option value="Supplier">Suppliers</option>
            </select>
          </label>

          <label className="text-sm text-[#465568]">
            Transaction type
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] px-3 py-2.5"
            >
              <option value="ALL">All types</option>
              <option value="CREDIT">Credit</option>
              <option value="REPAYMENT">Repayment</option>
              <option value="PURCHASE">Purchase</option>
              <option value="PAYMENT">Payment</option>
            </select>
          </label>
        </div>

        <div className="mt-4">
          <Button type="submit" loading={loading} className="w-auto">
            Generate report
          </Button>
        </div>
      </form>

      {error && (
        <p className="mb-4 border border-[#F0D1CE] bg-white p-3 text-sm text-[#B34A45]">
          {error}
        </p>
      )}

      {report && (
        <section className="border border-[#E0E6EB] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E6EB] p-5">
            <div>
              <h2 className="text-sm font-semibold text-[#172438]">
                Report results
              </h2>
              <p className="mt-1 text-xs text-[#667385]">
                Showing {firstRecord}–{lastRecord} of {totalCount} transactions
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md border border-[#D1D5DB] px-3 py-2 text-sm hover:bg-gray-50"
            >
              Print report
            </button>
          </div>

          {report.totals && (
            <div className="grid gap-4 border-b border-[#E0E6EB] p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#667385]">
                  Credits and purchases
                </p>
                <p className="mt-1 text-lg font-semibold text-[#1A6E66]">
                  {formatMoney(report.totals.balance_added)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#667385]">
                  Repayments and supplier payments
                </p>
                <p className="mt-1 text-lg font-semibold text-[#B34A45]">
                  {formatMoney(report.totals.balance_reduced)}
                </p>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F9FAFB] text-xs text-[#667385]">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Account</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E0E6EB]">
                {rows.map((item) => (
                  <tr key={`${item.account_type}-${item.id}`}>
                    <td className="whitespace-nowrap px-5 py-3 text-[#667385]">
                      {formatDate(item.transaction_date)}
                    </td>

                    <td className="px-5 py-3 text-[#172438]">
                      <p className="font-medium">{item.account_name}</p>
                      <p className="mt-0.5 text-xs text-[#667385]">
                        {item.account_type}
                      </p>
                    </td>

                    <td className="px-5 py-3 text-[#465568]">
                      {item.transaction_type}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-[#172438]">
                      {formatMoney(item.amount)}
                    </td>
                  </tr>
                ))}

                {rows.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-5 py-8 text-center text-[#667385]">
                      No report data found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E0E6EB] px-5 py-4">
            <p className="text-xs text-[#667385]">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => generateReport(null, page - 1)}
                className="rounded-md border border-[#D1D5DB] px-3 py-2 text-xs font-medium text-[#465568] hover:bg-[#F6F8FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => generateReport(null, page + 1)}
                className="rounded-md border border-[#D1D5DB] px-3 py-2 text-xs font-medium text-[#465568] hover:bg-[#F6F8FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export default Reports
