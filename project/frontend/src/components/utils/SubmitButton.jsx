import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "../ui/spinner";
import callWithLoading from "@/utils/callWithLoading";

export default function SubmitButton({ onClick = () => {}, navigate, children, ...props }) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (await callWithLoading(onClick, setLoading) && navigate) navigate();
  };

  return (
    <Button disabled={loading} onClick={handleClick} {...props}>
      {loading && <Spinner />}
      {children}
    </Button>
  );
}