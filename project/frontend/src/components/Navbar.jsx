import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import logo from "@/assets/logo.svg";
import { Button } from "@/components/ui/button";
import defaultPfp from "@/assets/default-pfp.jpg"

import {
  Avatar,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "./ui/spinner";
import { api } from "@/utils/api";
import { showToast } from "@/utils/showToast";


export default function Navbar() {
  const { user, setUser, loading } = useAuth();

  const isMentorOrSupervisor = user?.role === "mentor" || user?.role === "supervisor";
  const isSupervisor = user?.role === "supervisor";

  return (
    <nav className="w-full flex items-center justify-between p-3 bg-sidebar text-background">
      {/* Logo */}
      <Link to="/tutorials" className="flex gap-3 items-center">
        <img src={logo} alt="CPC Logo" className="h-15" />
        <p className="text-4xl font-semibold">CPC</p>
      </Link>

      {/* Nav Links */}
      <div className="flex justify-between gap-10">
        <Link to="/tutorials" className="text-shadow-lg hover:underline">Tutorials</Link>
        <Link to="/leaderboard" className="text-shadow-lg hover:underline">Leaderboard</Link>
        <Link to="/about" className="text-shadow-lg hover:underline">About</Link>
        {isMentorOrSupervisor && (
          <DropdownMenu>
            <DropdownMenuTrigger>Admin Options ▾</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link to="/admin-options/assignments">Assignments</Link>
              </DropdownMenuItem>
              {isSupervisor && (
                <DropdownMenuItem asChild>
                  <Link to="/admin-options/verify-accounts">Verify Accounts</Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Auth */}
      <div className="flex gap-3">
        {loading ? <Spinner /> : (!user ? (
          <>
            <Button size="sm" asChild>
              <Link to="/login">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/signup">Sign up</Link>
            </Button>
          </>
        ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src={user?.profilePicture.url ? user.profilePicture.url : defaultPfp} />
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem>Profile stats</DropdownMenuItem>
                  <DropdownMenuItem>Change account details</DropdownMenuItem>
                  <DropdownMenuItem>Hackerrank details</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={async () => {
                  async function logout() {
                    const res = await api("/auth/logout", {
                      method: "POST"
                    })

                    const resBody = await res.json()
                    showToast(resBody, res.status)

                    setUser(null)
                  }

                  logout()
                }}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        ))}
      </div>
    </nav>
  );
}