import { Input } from "../ui/input";
import { Button } from "../ui/button";
import logo from "@/assets/logo.png";
import { FaUpload } from "react-icons/fa";
import { useRef } from "react";

const BasicInfo = ({onNext}) => {
  const profilePictureRef = useRef(null)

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

        <div className="flex gap-3 flex-col">
          <Input placeholder="Full name (permanent, you can't change this later)" />
          <Input placeholder="Graduation year" />
          <Input placeholder="Email" />
          <Input placeholder="Password" />

          <input ref={profilePictureRef} type="file" className="hidden" />
          <Button className="gap-5 font-normal h-10 border border-(--input-border)" onClick={() => profilePictureRef.current.click()}>
            <p>Upload Profile Picture</p>
            <FaUpload />
          </Button>
        </div>

        <div className="flex justify-center">
          <Button size="lg" onClick={onNext}>Next</Button>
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

export default BasicInfo;