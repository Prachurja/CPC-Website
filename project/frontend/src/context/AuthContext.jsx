import { showToast } from "@/utils/showToast"
import { createContext, useContext, useState } from "react"
import { api } from "@/utils/api"
import { useEffect } from "react"

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)

  useEffect(async () => {
    const res = await api("/auth/me", {
      method: "GET",
    })

    const resBody = await res.json()

    if(res.status === 200) {
      setUser(resBody.data.user)
    }

    else {
      showToast(resBody, res.status)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)