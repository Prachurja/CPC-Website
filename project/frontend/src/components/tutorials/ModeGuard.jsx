import { useParams, Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/useAuth";

const MODE_HIERARCHY = ["guest", "student", "teacher"];

export const ModeGuard = () => {
  const { mode: requestedMode } = useParams();
  const { user, authLoading } = useAuth();
  const location = useLocation();
  const parentContext = useOutletContext();

  if (authLoading) return null;

  const allowedMode = user
    ? (["moderator", "admin"].includes(user.role) ? "teacher" : "student")
    : "guest";

  // Build available modes based on allowed mode
  let availableModes;
  if (allowedMode === "teacher") availableModes = ["student", "teacher"];
  else if (allowedMode === "student") availableModes = ["student"];
  else availableModes = ["guest"];

  const requestedIndex = MODE_HIERARCHY.indexOf(requestedMode);
  const allowedIndex = MODE_HIERARCHY.indexOf(allowedMode);

  if (requestedIndex === -1 || requestedIndex > allowedIndex) {
    const fallbackMode = MODE_HIERARCHY[allowedIndex];
    toast.error(`Invalid or unauthorised mode. Redirecting to ${fallbackMode} mode.`);
    const newPath = location.pathname.replace(`/${requestedMode}/`, `/${fallbackMode}/`);
    return <Navigate to={newPath} replace />;
  }

  return <Outlet context={{ ...parentContext, mode: requestedMode, availableModes }} />;
};