import { showToast } from "@/utils/showToast"
import { createContext, useContext, useState } from "react"
import { api } from "@/utils/api"
import { useEffect } from "react"

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUser() {
      const res = await api("/auth/me", {
        method: "GET"
      })

      const resBody = await res.json()

      if(res.status === 200) {
        setUser(resBody.data.user)
      }

      else if(res.status !== 401) {
        showToast(resBody, res.status)
      }

      setLoading(false)
    }

    fetchUser()
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)