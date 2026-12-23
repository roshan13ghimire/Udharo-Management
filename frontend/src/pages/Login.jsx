import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import AuthLayout from "../templates/AuthLayout"
import Button from "../components/Button"

function Login() {
  const { login, loading } = useAuth()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")

    try {
      await login(username.trim(), password)
    } catch (err) {
      const responseData = err.response?.data

      if (responseData?.detail) {
        setError("Incorrect username or password.")
      } else if (!err.response) {
        setError("Cannot connect to the server. Please try again.")
      } else {
        setError("Login failed. Please check your details.")
      }
    }
  }

  return (
    <AuthLayout>
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-7 sm:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">
            Udhar Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to manage your business accounts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Username
            </label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              placeholder="Enter your username"
              required
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className="w-full rounded-md border border-[#D1D5DB] px-3 py-2.5 pr-11 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-800"
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <Button type="submit" loading={loading}>
            Sign in
          </Button>
        </form>

        <p className="mt-6 border-t border-[#E5E7EB] pt-5 text-center text-xs text-gray-500">
          Secure access for authorized family members.
        </p>
      </div>

      <p className="mt-5 text-center text-xs text-gray-400">
        Udhar Management System
      </p>
    </AuthLayout>
  )
}

export default Login