
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"
import authService from "../services/authService"
import accountService from "../services/accountService"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    authService.isAuthenticated()
  )

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true

    async function loadUser() {
      if (!authService.isAuthenticated()) return

      try {
        const currentUser = await accountService.getCurrentUser()

        if (active) {
          setUser(currentUser)
        }
      } catch (error) {
        if (active) {
          setUser(null)
        }
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  async function login(username, password) {
    setLoading(true)

    try {
      await authService.login(username, password)

      const currentUser = await accountService.getCurrentUser()

      setUser(currentUser)
      setIsAuthenticated(true)

      return true
    } catch (error) {
      authService.logout()
      setUser(null)
      setIsAuthenticated(false)
      throw error
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    authService.logout()
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }

  return context
}
