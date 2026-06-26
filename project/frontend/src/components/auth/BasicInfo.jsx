import { Button } from "../ui/button";
import { Input } from "../ui/input";
import logo from "@/assets/logo.svg";
import { FaUpload } from "react-icons/fa";
import { useRef } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import FieldWithError from "../utils/FieldWithError";

const BasicInfo = ({ registrationData, setRegistrationData, registrationDataErrors, setRegistrationDataErrors, onNext }) => {
  const profilePictureRef = useRef(null);

  const handleChange = (field, value) => {
      setRegistrationData({ ...registrationData, [field]: value });

      if (registrationDataErrors[field]) {
          const { [field]: _, ...rest } = registrationDataErrors;
          setRegistrationDataErrors(rest);
      }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear + 6 - 1900 + 1 },
    (_, i) => currentYear + 6 - i
  );

  const getClassLabel = (year) => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const isAugustOrLater = now.getMonth() >= 7;

    const effectiveYear = isAugustOrLater ? currentYear + 1 : currentYear;
    const diff = year - effectiveYear;

    if (diff === 0) return "Class 12";
    if (diff >= 1 && diff <= 6) return `Class ${12 - diff}`;
    return "Graduated";
  };

  const getSessions = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const isAugustOrLater = now.getMonth() >= 7;

    const endYear = isAugustOrLater ? currentYear + 2 : currentYear + 1;
    const sessions = [];

    for (let start = 2023; start < endYear; start++) {
      sessions.push(`${start}-${start + 1}`);
    }

    return sessions.reverse();
  };

  const sessions = getSessions();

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

        <div className="flex flex-col gap-3">
          <FieldWithError fieldName="fullName" errorsObject={registrationDataErrors}>
            <Input value={registrationData.fullName} onChange={e => handleChange("fullName", e.target.value)} id="fullName" name="fullName" type="text" placeholder="Full name" />
          </FieldWithError>

          <FieldWithError fieldName="graduationYear" errorsObject={registrationDataErrors}>
            <Select value={registrationData.graduationYear} onValueChange={value => handleChange("graduationYear", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Graduation year" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {years.map((year) => (
                    <SelectItem key={year} value={String(year)} className="flex gap-1">
                      <span>{year}</span>
                      <span className="text-muted-foreground text-xs">{getClassLabel(year)}</span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FieldWithError>

          <FieldWithError fieldName="joinedSession" errorsObject={registrationDataErrors}>
            <Select value={registrationData.joinedSession} onValueChange={value => handleChange("joinedSession", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Joined session" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {sessions.map((session) => (
                    <SelectItem key={session} value={session}>
                      {session}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FieldWithError>

          <FieldWithError fieldName="email" errorsObject={registrationDataErrors}>
            <Input value={registrationData.email} onChange={e => handleChange("email", e.target.value)} id="email" name="email" type="text" placeholder="Email" />
          </FieldWithError>

          <FieldWithError fieldName="password" errorsObject={registrationDataErrors}>
            <Input value={registrationData.password} onChange={e => handleChange("password", e.target.value)} id="password" name="password" type="text" placeholder="Password" />
          </FieldWithError>

          <FieldWithError fieldName="profilePicture" errorsObject={registrationDataErrors}>
            <Button
              type="button"
              className="gap-5 font-normal h-10 border border-(--input-border)"
              onClick={() => profilePictureRef.current.click()}
            >
              <p>Upload Profile Picture</p>
              <FaUpload />
            </Button>
            <Input onChange={e => handleChange("profilePicture", e.target.files[0])} id="profilePicture" name="profilePicture" ref={profilePictureRef} type="file" className="hidden" accept="image/*" />
          </FieldWithError>
        </div>

        <div className="flex justify-center">
          <Button size="lg" type="button" onClick={onNext}>Next</Button>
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