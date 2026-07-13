import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Spinner } from "@/components/ui/spinner"

function RequireAdmin({ children }) {
  const { user, authLoading } = useAuth();

  const hasAccess = user?.role === "admin";

  useEffect(() => {
    if (!authLoading && !user) toast.error("You need to be logged in AND be a admin to access this page.");
    else if (!authLoading && !hasAccess) toast.error("You need to be a admin to access this page.");
  }, [authLoading]);

  if (authLoading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!hasAccess) return <Navigate to="/tutorials" replace />;

  return children;
}

export default RequireAdmin;