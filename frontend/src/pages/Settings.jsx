
import { useEffect, useState } from "react"
import accountService from "../services/accountService"
import PageHeader from "../components/PageHeader"
import Button from "../components/Button"

const initialForm = {
  username: "",
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  confirmPassword: "",
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (!data) {
    return "Something went wrong. Please try again."
  }

  if (typeof data === "string") {
    return data
  }

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(" ")
        : String(messages)

      return `${field}: ${message}`
    })
    .join(" ")
}

function Settings() {
  const [members, setMembers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [form, setForm] = useState(initialForm)

  async function loadMembers() {
    try {
      setError("")

      const [data, user] = await Promise.all([
        accountService.getAll(),
        accountService.getCurrentUser(),
      ])

      setMembers(data)
      setCurrentUser(user)
    } catch {
      setError("Unable to load family accounts.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMembers()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function resetForm() {
    setForm(initialForm)
    setShowForm(false)
    setError("")
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError("")
    setSuccess("")

    if (!currentUser?.is_superuser) {
      setError("You do not have permission to create family accounts.")
      return
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    if (!form.password.trim()) {
      setError("Please enter a password.")
      return
    }

    const memberData = {
      username: form.username.trim(),
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      password: form.password,
    }

    try {
      setCreating(true)

      const newMember = await accountService.create(memberData)

      setMembers((previous) => [...previous, newMember])

      setForm(initialForm)
      setShowForm(false)

      setSuccess("Family account created successfully.")
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage access to your business workspace."
      />

      <section className="border border-[#E5E7EB] bg-white">
        {/* Section header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] p-5">
          <div>
            <h2 className="text-sm font-semibold">Family members</h2>
            <p className="mt-1 text-xs text-gray-500">
              Accounts that can access the shared business records.
            </p>
          </div>

          {currentUser?.is_superuser && (
            <Button
              onClick={() => {
                setShowForm((previous) => !previous)
                setError("")
                setSuccess("")
              }}
            >
              {showForm ? "Cancel" : "+ Add family member"}
            </Button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <p className="border-b border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Success message */}
        {success && (
          <p className="border-b border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </p>
        )}

        {/* Create family member form */}
        {showForm && currentUser?.is_superuser && (
          <form
            onSubmit={handleSubmit}
            className="border-b border-[#E5E7EB] p-5"
          >
            <h3 className="mb-4 text-sm font-semibold">
              Create family account
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  First name
                </label>
                <input
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Last name
                </label>
                <input
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Username
                </label>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  required
                  autoComplete="username"
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Email (optional)
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Confirm password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-600"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create account"}
              </Button>

              <button
                type="button"
                onClick={resetForm}
                className="border border-gray-300 px-4 py-2 text-sm text-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Family member list */}
        {loading ? (
          <p className="p-5 text-sm text-gray-500">
            Loading accounts...
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {[member.first_name, member.last_name]
                      .filter(Boolean)
                      .join(" ") || member.username}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {member.username}
                  </p>
                </div>

                <span className="text-xs text-emerald-700">
                  Account
                </span>
              </div>
            ))}

            {members.length === 0 && (
              <p className="p-5 text-sm text-gray-500">
                No family accounts found.
              </p>
            )}
          </div>
        )}
      </section>
    </>
  )
}

export default Settings
