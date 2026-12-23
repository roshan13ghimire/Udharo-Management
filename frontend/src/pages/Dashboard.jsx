
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  Users,
  Truck,
  ArrowDownLeft,
  ArrowUpRight,
  UserPlus,
  PlusCircle,
  Wallet,
  HandCoins,
  ArrowRight,
} from "lucide-react"
import dashboardService from "../services/dashboardService"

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

function getTransactionStyle(type) {
  const normalized = String(type || "").toUpperCase()

  if (normalized.includes("REPAYMENT") || normalized.includes("PAYMENT")) {
    return {
      label: type,
      className: "bg-[#E3F2ED] text-[#1A6E66]",
    }
  }

  if (normalized.includes("CREDIT") || normalized.includes("PURCHASE")) {
    return {
      label: type,
      className: "bg-[#FAEBE8] text-[#B34A45]",
    }
  }

  return {
    label: type || "—",
    className: "bg-[#F1F3F5] text-[#667385]",
  }
}

function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    dashboardService.getSummary()
      .then((response) => {
        if (active) {
          setData(response.data)
          setError("")
        }
      })
      .catch(() => {
        if (active) {
          setError("Unable to load dashboard information.")
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="py-10 text-sm text-[#667385]">
        Loading dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="border border-[#F0D1CE] bg-white p-5 text-sm text-[#B34A45]">
        {error}
      </div>
    )
  }

  if (!data) return null

  const summary = data.financial_summary || {}
  const statistics = data.statistics || {}

  const recent = [
    ...(data.recent_customer_transactions || []).map((item) => ({
      ...item,
      account: item.customer_name,
      kind: "Customer",
    })),
    ...(data.recent_supplier_transactions || []).map((item) => ({
      ...item,
      account: item.supplier_name,
      kind: "Supplier",
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.transaction_date).getTime() -
        new Date(a.transaction_date).getTime()
    )
    .slice(0, 5)

  const cards = [
    {
      label: "Total receivable",
      value: formatMoney(summary.total_receivable),
      description: "Outstanding from customers",
      icon: ArrowDownLeft,
      accent: "#1A6E66",
      iconBg: "#E3F2ED",
      iconColor: "#1A6E66",
    },
    {
      label: "Total payable",
      value: formatMoney(summary.total_payable),
      description: "Outstanding to suppliers",
      icon: ArrowUpRight,
      accent: "#B34A45",
      iconBg: "#FAEBE8",
      iconColor: "#B34A45",
    },
    {
      label: "Active customers",
      value: Number(statistics.active_customers || 0).toLocaleString("en-IN"),
      description: "Registered customers",
      icon: Users,
      accent: "#1A2E4D",
      iconBg: "#E8F0F7",
      iconColor: "#1A2E4D",
    },
    {
      label: "Active suppliers",
      value: Number(statistics.active_suppliers || 0).toLocaleString("en-IN"),
      description: "Registered suppliers",
      icon: Truck,
      accent: "#A87324",
      iconBg: "#FAF2E0",
      iconColor: "#A87324",
    },
  ]

  const quickActions = [
    {
      label: "Add customer",
      icon: UserPlus,
      path: "/customers",
    },
    {
      label: "Record credit",
      icon: PlusCircle,
      path: "/transactions",
    },
    {
      label: "Record repayment",
      icon: HandCoins,
      path: "/transactions",
    },
    {
      label: "Add supplier",
      icon: Truck,
      path: "/suppliers",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[13px] text-[#667385]">
            Business overview
          </p>

          <h1 className="text-[28px] font-bold tracking-tight text-[#172438]">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#667385]">
            Monitor your customer receivables and supplier payables.
          </p>
        </div>

        <Link
          to="/transactions"
          className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg bg-[#1A2E4D] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#263F63] sm:self-auto"
        >
          <PlusCircle size={17} />
          Add transaction
        </Link>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="relative min-h-[142px] overflow-hidden rounded-[10px] border border-[#E0E6EB] bg-white p-5"
            >
              <div
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: card.accent }}
              />

              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-[#667385]">
                  {card.label}
                </p>

                <div
                  className="flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{ backgroundColor: card.iconBg }}
                >
                  <Icon
                    size={18}
                    style={{ color: card.iconColor }}
                    strokeWidth={1.8}
                  />
                </div>
              </div>

              <p className="mt-4 text-[23px] font-bold tracking-tight text-[#172438]">
                {card.value}
              </p>

              <p className="mt-1 text-[11px] text-[#667385]">
                {card.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Recent activity and quick actions */}
      <section>
        <div className="mb-5">
          <h2 className="text-[19px] font-semibold text-[#172438]">
            Recent activity
          </h2>

          <p className="mt-1 text-xs text-[#667385]">
            Latest recorded customer and supplier transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,760px)_300px] xl:justify-between">
          {/* Transactions table */}
          <div className="min-w-0 overflow-hidden rounded-[10px] border border-[#E0E6EB] bg-white">
            {recent.length === 0 ? (
              <div className="p-8 text-center">
                <Wallet
                  size={25}
                  className="mx-auto text-[#AAB3BE]"
                />
                <p className="mt-3 text-sm font-medium text-[#172438]">
                  No transactions yet
                </p>
                <p className="mt-1 text-xs text-[#667385]">
                  Your recent activity will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead className="border-b border-[#E0E6EB] bg-[#F9FAFB]">
                    <tr className="h-12 text-[10px] font-semibold uppercase tracking-wide text-[#667385]">
                      <th className="px-5">Date</th>
                      <th className="px-5">Account</th>
                      <th className="px-5">Type</th>
                      <th className="px-5 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E0E6EB]">
                    {recent.map((item) => {
                      const transactionStyle = getTransactionStyle(
                        item.transaction_type
                      )

                      return (
                        <tr
                          key={`${item.kind}-${item.id}`}
                          className="h-[72px] transition-colors hover:bg-[#FAFBFC]"
                        >
                          <td className="whitespace-nowrap px-5 text-[11px] text-[#667385]">
                            {formatDate(item.transaction_date)}
                          </td>

                          <td className="px-5">
                            <p className="text-[13px] font-semibold text-[#172438]">
                              {item.account || "—"}
                            </p>
                            <p className="mt-1 text-[10px] text-[#667385]">
                              {item.kind}
                            </p>
                          </td>

                          <td className="px-5">
                            <span
                              className={`inline-flex min-h-7 items-center rounded-full px-3 text-[10px] font-semibold ${transactionStyle.className}`}
                            >
                              {transactionStyle.label}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 text-right text-[13px] font-semibold text-[#172438]">
                            {formatMoney(item.amount)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-end border-t border-[#E0E6EB] px-5 py-3">
              <Link
                to="/transactions"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A2E4D] hover:text-[#1A6E66]"
              >
                View all transactions
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <div className="rounded-[10px] border border-[#E0E6EB] bg-white p-5">
              <h3 className="text-base font-semibold text-[#172438]">
                Quick actions
              </h3>

              <div className="mt-4 space-y-1">
                {quickActions.map(({ label, icon: Icon, path }) => (
                  <Link
                    key={label}
                    to={path}
                    className="flex min-h-[38px] items-center gap-3 rounded-md px-2 text-[12px] font-medium text-[#465568] transition-colors hover:bg-[#F6F8FA] hover:text-[#1A6E66]"
                  >
                    <Icon
                      size={17}
                      className="text-[#1A6E66]"
                      strokeWidth={1.8}
                    />
                    {label}
                    <ArrowRight
                      size={13}
                      className="ml-auto text-[#AAB3BE]"
                    />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[10px] bg-[#E3F2ED] p-5">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-[#1A6E66]" />
                <h3 className="text-sm font-semibold text-[#1A6E66]">
                  Keep your books up to date
                </h3>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-[#426B65]">
                Record customer credits, repayments, supplier purchases, and
                payments regularly to keep your business balances accurate.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="pb-2 text-[10px] text-[#8A96A5]">
        Udharo · Business account overview
      </footer>
    </div>
  )
}

export default Dashboard
