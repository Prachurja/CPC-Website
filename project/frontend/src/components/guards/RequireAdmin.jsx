import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/useAuth";
import { Spinner } from "@/components/ui/spinner"

function RequireAdmin({ children, redirect = "/tutorials", showToast = true }) {
  const { user, authLoading } = useAuth();

  const hasAccess = user?.role === "admin";

  useEffect(() => {
    if (!authLoading && !user && showToast) toast.error("You need to be logged in AND be a admin to access this page.");
    else if (!authLoading && !hasAccess && showToast) toast.error("You need to be a admin to access this page.");
  }, [authLoading, hasAccess, showToast]);

  if (authLoading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!hasAccess) return <Navigate to={redirect} replace />;

  return children;
}

export default RequireAdmin;