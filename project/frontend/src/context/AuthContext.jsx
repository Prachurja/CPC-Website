import { showToast } from "@/utils/showToast"
import { useState } from "react"
import api from "@/utils/api"
import { useEffect } from "react"
import { AuthContext } from "./useAuth"

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await api.get("/auth/me", { skipToast: true })
        setUser(res.data.user)
      }

      catch(error) {
        if(error.response.status !== 401) {
          showToast(error.response)
        }
      }

      finally {
        setAuthLoading(false)
      }
    }

    fetchUser()
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, authLoading }}>
      {children}
    </AuthContext.Provider>
  )
}