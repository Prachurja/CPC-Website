import { Input } from "../ui/input";
import { Button } from "../ui/button";
import logo from "@/assets/logo.svg";
import { FaUpload } from "react-icons/fa";
import { useRef } from "react";
import { FaArrowDown } from "react-icons/fa6";
import FieldWithError from "../utils/FieldWithError";

const HackerrankInfo = ({registrationData, setRegistrationData, registrationDataErrors, setRegistrationDataErrors, onPrev, onNext}) => {
  const hackerrankProfileScreenshotRef = useRef(null)

  const handleChange = (field, value) => {
      setRegistrationData({ ...registrationData, [field]: value });
      setRegistrationDataErrors({})
  };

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

        <div className="flex gap-3 flex-col relative overflow-visible">
          <FieldWithError fieldName="mainHackerrankUsername" errorsObject={registrationDataErrors}>
            <Input value={registrationData.mainHackerrankUsername} onChange={e => handleChange("mainHackerrankUsername", e.target.value)} id="mainHackerrankUsername" name="mainHackerrankUsername" type="text" placeholder="Hackerrank username" />
          </FieldWithError>
          
          <FieldWithError fieldName="hackerrankProfileScreenshot" errorsObject={registrationDataErrors}>
            <Button
              type="button"
              className="gap-5 font-normal h-10 border border-(--input-border)"
              onClick={() => hackerrankProfileScreenshotRef.current.click()}
            >
              <p>Upload Profile Picture</p>
              <FaUpload />
            </Button>
            <Input onChange={e => handleChange("hackerrankProfileScreenshot", e.target.files[0])} id="hackerrankProfileScreenshot" name="hackerrankProfileScreenshot" ref={hackerrankProfileScreenshotRef} type="file" className="hidden" accept="image/*" />
          </FieldWithError>

          <div className={`items-center flex gap-2 h-full absolute -right-28 ${registrationDataErrors.mainHackerrankUsername ? "text-(--input-border-error)" : ""}`}>
            <p className="text-8xl pb-4 font-extralight">{"}"}</p>
            <p className="text-sm italic w-10">{registrationDataErrors.mainHackerrankUsername ? "(if you wanna provide it, provide both things)" : "(optional)"}</p>
          </div>
        </div>
        
        <div className="flex gap-5 px-40 justify-between">
          <Button size="lg" onClick={onPrev}>Prev</Button>
          <Button size="lg" onClick={onNext}>Next</Button>
        </div>

        <div className="flex gap-2 flex-col">
            <p className="font-semibold">Confused? See this tutorial <FaArrowDown className="inline" /></p>
            <div className="relative pb-[56.25%] w-full">
                <iframe className="absolute inset-0 w-full h-full" src="https://www.youtube.com/embed/s8cP1Vt5US8?si=L6sY3VA_TcK1gyte" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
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

export default HackerrankInfo;