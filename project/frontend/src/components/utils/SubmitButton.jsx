import { Button } from "@/components/ui/button";
import { Spinner } from "../ui/spinner";

export default function SubmitButton({ loading, children, ...props }) {
  return (
    <Button disabled={loading} {...props}>
      {loading && <Spinner />}
      {children}
    </Button>
  );
}