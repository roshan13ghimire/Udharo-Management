
import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  Truck,
  ArrowLeftRight,
  FileBarChart,
  Settings,
} from "lucide-react"

const navigation = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Customers", path: "/customers", icon: Users },
  { label: "Suppliers", path: "/suppliers", icon: Truck },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { label: "Reports", path: "/reports", icon: FileBarChart },
  { label: "Settings", path: "/settings", icon: Settings },
]

function Sidebar({ onNavigate }) {
  return (
    <aside className="flex h-full min-h-screen w-[248px] shrink-0 flex-col border-r border-[#E0E6EB] bg-white">
      <div className="flex h-[82px] shrink-0 items-center gap-3 border-b border-[#E0E6EB] px-7">
        <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] bg-[#1A2E4D] text-lg font-bold text-white">
          U
        </div>

        <div>
          <p className="text-sm font-semibold text-[#172438]">
            Udharo
          </p>
          <p className="text-[11px] text-[#667385]">
            Management
          </p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#667385]">
          Management Workspace
        </p>

        <div className="space-y-2">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex h-[42px] items-center gap-3 rounded-lg px-3 text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#E8F0F7] font-semibold text-[#1A2E4D]"
                    : "text-[#667385] hover:bg-[#F6F8FA] hover:text-[#172438]"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="mx-6 border-t border-[#E0E6EB] py-5">
        <p className="text-[11px] text-[#667385]">
          Udharo
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
