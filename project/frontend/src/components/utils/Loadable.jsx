import { Spinner } from "../ui/spinner";
import { useState, useEffect } from "react";
import callWithLoading from "@/utils/callWithLoading";

export default function Loadable({ loadData, children }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    callWithLoading(loadData, setLoading);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return loading ? <Spinner /> : children
}