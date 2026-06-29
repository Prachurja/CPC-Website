import { useState } from "react";
import { showToast } from "@/utils/showToast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/utils/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import logo from "@/assets/logo.png";
import FieldWithError from "@/components/utils/FieldWithError";
import SchoolOrHomeToggle from "@/components/auth/SchoolOrHomeToggle";
import SubmitButton from "@/components/utils/SubmitButton";
import callWithLoading from "@/utils/callWithLoading";

const Login = () => {
  const [registrationData, setRegistrationData] = useState({
    email: "",
    password: "",
    temporary: true
  })
  const [registrationDataErrors, setRegistrationDataErrors] = useState({})

  const navigate = useNavigate()
  const { setUser } = useAuth()

  const [loginLoading, setLoginLoading] = useState(false)

  function onClick() {
    async function login() {
      await callWithLoading(async () => {
        const res = await api.post("/auth/login", registrationData)
        setUser(res.data.user)
      }, setLoginLoading)

      navigate("/tutorials")
    }

    login()
  }

  return (
    <div className="flex px-60 py-12 justify-between">
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-7">
          <h1 className="text-5xl font-bold">Login</h1>
          <div className="text-3xl font-semibold">
            <h2>Welcome back to SBS CPC!</h2>
            <h2>Fill in the details below to login</h2>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <FieldWithError fieldName="email" errorsObject={registrationDataErrors}>
            <Input value={registrationData.email} onChange={e => setRegistrationData({...registrationData, email: e.target.value})} id="email" name="email" type="text" placeholder="Email" />
          </FieldWithError>

          <FieldWithError fieldName="password" errorsObject={registrationDataErrors}>
            <Input value={registrationData.password} onChange={e => setRegistrationData({...registrationData, password: e.target.value})} id="password" name="password" type="text" placeholder="Password" />
          </FieldWithError>
        </div>

        <div className="px-20">
            <SchoolOrHomeToggle registrationData={registrationData} setRegistrationData={setRegistrationData} />
        </div>

        <div className="flex justify-center">
          <SubmitButton size="lg" type="button" loading={loginLoading} onClick={onClick}>Submit</SubmitButton>
        </div>
      </div>
      <div className="flex flex-col gap-7 items-center mt-5">
        <img src={logo} alt="logo" className="w-96" />
        <p className="font-semibold w-90 flex flex-col gap-1 items-center">
          <span>Did you know?</span>
          <span className="text-center">SBS CPC was first established in 2023 with Hossain Mostofa Jayed as the club president</span>
        </p>
      </div>
    </div>
  )
}

export default Login