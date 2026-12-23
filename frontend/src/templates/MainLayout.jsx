
import { useState } from "react"
import { Outlet } from "react-router-dom"
import { X } from "lucide-react"
import Sidebar from "../components/Sidebar"
import Navbar from "../components/Navbar"

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F6F8FA]">
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          />

          <div className="absolute inset-y-0 left-0">
            <div className="absolute right-2 top-3 z-10">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-white p-2 text-gray-600 shadow-sm"
                aria-label="Close navigation"
              >
                <X size={19} />
              </button>
            </div>

            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setMenuOpen(true)} />

        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default MainLayout
