import { useState } from "react";
import BasicInfo from "../components/signup/BasicInfo";
import HackerrankInfo from "../components/signup/HackerrankInfo";
import SchoolOrHome from "../components/signup/SchoolOrHome";

const Signup = () => {
  const [page, setPage] = useState(1);

  return (
    <>
      {page === 1 && <BasicInfo onNext={() => setPage(2)} />}
      {page === 2 && <HackerrankInfo onPrev={() => setPage(1)} onNext={() => setPage(3)} />}
      {page === 3 && <SchoolOrHome onPrev={() => setPage(2)} onSubmit={() => {}} />}
    </>
  );
};

export default Signup;