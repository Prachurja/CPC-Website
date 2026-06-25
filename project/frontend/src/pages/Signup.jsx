import { useState } from "react";
import BasicInfo from "../components/signup/BasicInfo";
import HackerrankInfo from "../components/signup/HackerrankInfo";
import SchoolOrHome from "../components/signup/SchoolOrHome";
import { showToast } from "@/utils/showToast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/utils/api";

const Signup = () => {
  const [page, setPage] = useState(1);
  const [registrationData, setRegistrationData] = useState({
    fullName: "",
    graduationYear: "",
    joinedSession: "",
    email: "",
    password: "",
    profilePicture: null,
    mainHackerrankUsername: "",
    hackerrankProfileScreenshot: null,
    temporary: true
  })
  const [registrationDataErrors, setRegistrationDataErrors] = useState({})

  const navigate = useNavigate()
  const { setUser } = useAuth()

  return (
    <>
      {page === 1 && <BasicInfo registrationData={registrationData} setRegistrationData={setRegistrationData} registrationDataErrors={registrationDataErrors} setRegistrationDataErrors={setRegistrationDataErrors} onNext={() => setPage(2)} />}
      {page === 2 && <HackerrankInfo registrationData={registrationData} setRegistrationData={setRegistrationData} registrationDataErrors={registrationDataErrors} setRegistrationDataErrors={setRegistrationDataErrors} onPrev={() => setPage(1)} onNext={() => setPage(3)} />}
      {page === 3 && <SchoolOrHome registrationData={registrationData} setRegistrationData={setRegistrationData} onPrev={() => setPage(2)} onSubmit={async () => {
        const formData = new FormData()

        Object.entries(registrationData).forEach(([key, value]) => {
          formData.append(key, value)
        })
        
        const res = await api("/auth/signup", {
          method: "POST",
          body: formData
        })

        const resBody = await res.json()
        showToast(resBody, res.status)

        if(resBody?.success) {
          setUser(resBody.data.user)
          navigate("/tutorials")
        }
      }} />}
    </>
  );
};

export default Signup;