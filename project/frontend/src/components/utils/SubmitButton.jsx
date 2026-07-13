import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "../ui/spinner";
import callWithLoading from "@/utils/callWithLoading";
import { useNavigate } from "react-router-dom";

export default function SubmitButton({ onClick, navigateTo, children, ...props }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate()

  const handleClick = () => {
    callWithLoading(onClick, setLoading);

    if (navigateTo !== undefined) {
      navigate(navigateTo)
    }
  };

  return (
    <Button disabled={loading} onClick={handleClick} {...props}>
      {loading && <Spinner />}
      {children}
    </Button>
  );
}