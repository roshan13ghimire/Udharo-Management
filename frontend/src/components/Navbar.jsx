
import { useState } from "react"
import { useLocation } from "react-router-dom"
import { Menu, LogOut, ChevronDown, User } from "lucide-react"
import { useAuth } from "../context/AuthContext"

function getDisplayName(user) {
  if (!user) return "Account"

  const fullName = [user.first_name, user.last_name]
    .filter(Boolean)
    .join(" ")
    .trim()

  return fullName || user.username || user.email || "Account"
}

function getInitials(user) {
  const name = getDisplayName(user)

  if (name === "Account") return "U"

  const parts = name.split(/\s+/)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return name.substring(0, 2).toUpperCase()
}

function getUserRole(user) {
  if (!user) return "Signed in"

  if (user.is_superuser) return "Super Administrator"
  if (user.is_staff) return "Staff"

  return "User"
}

function getPageTitle(pathname) {
  const routes = [
    { path: "/dashboard", title: "Dashboard" },
    { path: "/customers", title: "Customers" },
    { path: "/suppliers", title: "Suppliers" },
    { path: "/transactions", title: "Transactions" },
    { path: "/reports", title: "Reports" },
    { path: "/settings", title: "Settings" },
  ]

  const matchedRoute = routes.find(
    (route) =>
      pathname === route.path ||
      pathname.startsWith(`${route.path}/`)
  )

  return matchedRoute?.title || "Dashboard"
}

function Navbar({ onMenuClick }) {
  const { logout, user } = useAuth()
  const location = useLocation()

  const [profileOpen, setProfileOpen] = useState(false)

  const displayName = getDisplayName(user)
  const initials = getInitials(user)
  const role = getUserRole(user)
  const pageTitle = getPageTitle(location.pathname)

  return (
    <header className="sticky top-0 z-30 flex h-[82px] shrink-0 items-center justify-between border-b border-[#E0E6EB] bg-white px-4 sm:px-6 lg:px-9">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#667385] hover:bg-[#F6F8FA] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2 text-[13px]">
          <span className="text-[#667385]">
            Business Workspace
          </span>
          <span className="text-[#AAB3BE]">/</span>
          <span className="font-medium text-[#172438]">
            {pageTitle}
          </span>
        </div>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-[#F6F8FA] sm:gap-3"
          aria-expanded={profileOpen}
          aria-label="Open user profile menu"
        >
          <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#E3F2ED] text-[12px] font-semibold text-[#1A6E66]">
            {initials}
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-[150px] truncate text-[12px] font-semibold text-[#172438]">
              {displayName}
            </p>
            <p className="text-[10px] text-[#667385]">
              {role}
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-[#667385] sm:block"
          />
        </button>

        {profileOpen && (
          <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-lg border border-[#E0E6EB] bg-white shadow-lg">
            <div className="border-b border-[#E0E6EB] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E3F2ED] text-sm font-semibold text-[#1A6E66]">
                  {initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172438]">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-[#667385]">
                    {user?.email || role}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-2">
              <div className="flex items-center gap-3 px-3 py-2 text-xs text-[#667385]">
                <User size={15} />
                {role}
              </div>

              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-[#B34A45] transition-colors hover:bg-[#FAEBE8]"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
