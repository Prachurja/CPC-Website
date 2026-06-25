import { Button } from "../ui/button";
import logo from "@/assets/logo.svg";
import home from "@/assets/home.svg";
import school from "@/assets/school.svg";

const SchoolOrHome = ({registrationData, setRegistrationData, onPrev, onSubmit}) => {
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
            <div className="flex flex-col gap-5 items-center">
                <div className="flex justify-between w-full">
                    <p className="font-semibold">Place of login</p>
                    <p className="italic">Click to select</p>
                </div>
                <div className="flex w-full select-none text-sm">
                    <div onClick={() => setRegistrationData({...registrationData, temporary: false})} className={`flex-1 border px-5 py-2 border-foreground flex items-center flex-col gap-2 rounded-tl-lg rounded-bl-lg ${!registrationData.temporary ? "bg-primary/50" : "hover:bg-primary/10"}`}>
                        <img src={home} alt="" className="w-30" />
                        <p>Home</p>
                    </div>
                    <div onClick={() => setRegistrationData({...registrationData, temporary: true})} className={`flex-1 border px-5 py-2 border-foreground flex items-center flex-col gap-2 rounded-tr-lg rounded-br-lg ${registrationData.temporary ? "bg-primary/50" : "hover:bg-primary/10"}`}>
                        <img src={school} alt="" className="w-30" />
                        <p>School</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex gap-2 justify-center">
          <Button size="lg" onClick={onPrev}>Prev</Button>
          <Button size="lg" onClick={onSubmit}>Submit</Button>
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

export default SchoolOrHome;