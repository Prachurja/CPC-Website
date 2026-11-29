import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/useAuth";
import { Spinner } from "../ui/spinner";

const ALLOWED_ROLES = ["moderator", "admin"];

function RequireModerator({ children, redirect = "/tutorials", showToast = true }) {
  const { user, authLoading } = useAuth();

  const hasAccess = user && ALLOWED_ROLES.includes(user.role);

  useEffect(() => {
    if (!authLoading && !user && showToast) toast.error("You need to be logged in AND be a moderator to access this page.");
    else if (!authLoading && !hasAccess && showToast) toast.error("You need to be a moderator to access this page.");
  }, [authLoading, hasAccess, showToast]);

  if (authLoading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!hasAccess) return <Navigate to={redirect} replace />;

  return children;
}

export default RequireModerator;