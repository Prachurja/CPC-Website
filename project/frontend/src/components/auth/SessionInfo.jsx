import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";
import SchoolOrHomeToggle from "./SchoolOrHomeToggle";
import SubmitButton from "@/components/utils/SubmitButton";

const SessionInfo = ({registrationData, setRegistrationData, onPrev, onSubmit}) => {
  const navigate = useNavigate();

  return (
    <div className="flex px-60 py-12 justify-between">
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-7">
          <h1 className="text-5xl font-bold">Sign up*</h1>
          <div className="text-3xl font-semibold">
            <h2>Welcome to SBS CPC!</h2>
            <h2>Create your CPC account here</h2>
          </div>
        </div>

        <div className="px-20">
            <SchoolOrHomeToggle registrationData={registrationData} setRegistrationData={setRegistrationData} />
        </div>

        <div className="flex gap-2 justify-center">
          <Button size="lg" onClick={onPrev}>Prev</Button>
          <SubmitButton size="lg" onClick={onSubmit} navigate={() => navigate("/tutorials")}>Submit</SubmitButton>
        </div>
      </div>

      <div className="flex flex-col gap-7 items-center mt-5">
        <img src={logo} alt="logo" className="w-96" />

        <p className="font-semibold w-80">
          *All sign-in's will be verified and matched to actual club members.
          Spam accounts or non-club members will be immediately removed
        </p>
      </div>
    </div>
  );
};

export default SessionInfo;