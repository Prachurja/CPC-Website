import { Link } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import logo from "@/assets/logo.png";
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
import api from "@/utils/api";


export default function Navbar() {
  const { user, setUser, authLoading } = useAuth();

  const isModeratorOrAdmin = user?.role === "moderator" || user?.role === "admin";
  const isAdmin = user?.role === "admin";
 
  return (
    <nav className="w-full flex items-center justify-between h-20 px-3 shrink-0 bg-sidebar text-background shadow-lg z-1 border-b border-background sticky top-0">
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
        {isModeratorOrAdmin && (
          <DropdownMenu>
            <DropdownMenuTrigger>Admin Options ▾</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem asChild>
                <Link to="/membership-options/assignments">Assignments</Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/membership-options/verify-accounts">Verify Accounts</Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Auth */}
      <div className="flex gap-3">
        {authLoading ? <Spinner /> : (!user ? (
          <>
            <Button size="sm" asChild>
              <Link to="/login">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/sign-up">Sign up</Link>
            </Button>
          </>
        ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src={user?.profilePicture?.url ? user.profilePicture.url : defaultPfp} />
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
                <DropdownMenuItem variant="destructive" onClick={async () => {
                  async function logout() {
                    await api.post("/auth/logout")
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