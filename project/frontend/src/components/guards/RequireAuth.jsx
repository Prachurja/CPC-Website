import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/useAuth";
import { Spinner } from "../ui/spinner";

function RequireAuth({ children, redirect = "/login", showToast = true }) {
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user && showToast) toast.error("You need to be logged in to access this page.");
  }, [authLoading, showToast]);

  if (authLoading) return <Spinner />;

  if (!user) return <Navigate to={redirect} replace />;
  return children;
}

export default RequireAuth;