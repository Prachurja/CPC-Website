import { useState } from "react";
import BasicInfo from "@/components/auth/BasicInfo";
import HackerrankInfo from "@/components/auth/HackerrankInfo";
import SessionInfo from "@/components/auth/SessionInfo";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/utils/api";
import callWithLoading from "@/utils/callWithLoading";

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

  const [signupLoading, setSignupLoading] = useState(false)

  return (
    <>
      {page === 1 && <BasicInfo registrationData={registrationData} setRegistrationData={setRegistrationData} registrationDataErrors={registrationDataErrors} setRegistrationDataErrors={setRegistrationDataErrors} onNext={() => {
        const errors = {};

        // Full name
        const trimmedName = registrationData.fullName.trim();
        if (!trimmedName) {
          errors.fullName = "You have to provide your full name";
        }

        // Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!registrationData.email) {
          errors.email = "You have to provide your email";
        } else if (!emailRegex.test(registrationData.email)) {
          errors.email = "Your email is invalid";
        }

        // Password
        if (!registrationData.password) {
          errors.password = "You have to provide your password";
        } else if (registrationData.password.length < 8) {
          errors.password = "Password must be at least 8 characters long";
        }

        // Graduation year — just needs something
        if (!registrationData.graduationYear) {
          errors.graduationYear = "You have to provide your graduation year";
        }

        // Joined session — just needs something
        if (!registrationData.joinedSession) {
          errors.joinedSession = "You have to provide the session in which you joined CPC";
        }

        if (Object.keys(errors).length > 0) {
          setRegistrationDataErrors(errors);
          return;
        }

        setPage(2);
      }} />}
      {page === 2 && <HackerrankInfo registrationData={registrationData} setRegistrationData={setRegistrationData} registrationDataErrors={registrationDataErrors} setRegistrationDataErrors={setRegistrationDataErrors} onPrev={() => setPage(1)} onNext={() => {
        const errors = {};

        const hasUsername = Boolean(registrationData.mainHackerrankUsername.trim());
        const hasScreenshot = Boolean(registrationData.hackerrankProfileScreenshot);

        if (hasUsername !== hasScreenshot) {
          errors.mainHackerrankUsername = "Hackerrank username and screenshot must be provided together.";
          errors.hackerrankProfileScreenshot = "Hackerrank username and screenshot must be provided together.";
        }

        if (Object.keys(errors).length > 0) {
          setRegistrationDataErrors(errors);
          return;
        }

        setPage(3);
      }} />}
      {page === 3 && <SessionInfo signupLoading={signupLoading} registrationData={registrationData} setRegistrationData={setRegistrationData} onPrev={() => setPage(2)} onSubmit={async () => {
        const formData = new FormData()

        Object.entries(registrationData).forEach(([key, value]) => {
          formData.append(key, value)
        })
        
        await callWithLoading(async () => {
          const res = await api.post("/auth/signup", formData)
          setUser(res.data.user)
        }, setSignupLoading)
        
        navigate("/tutorials")
      }} />}
    </>
  );
};

export default Signup;