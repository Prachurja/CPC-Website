import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Spinner } from "../ui/spinner";

function RequireAuth({ children }) {
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) toast.error("You need to be logged in to access this page.");
  }, [authLoading]);

  if(authLoading) return <Spinner />

  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default RequireAuth;