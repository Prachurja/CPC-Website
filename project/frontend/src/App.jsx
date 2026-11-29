import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";

import About from "./pages/About";
import Leaderboard from "./pages/Leaderboard";
import Login from "./pages/Login";
import MyAccount from "./pages/MyAccount";
import Signup from "./pages/Signup";
import Tutorials from "./pages/Tutorials";
import Assignments from "./pages/Assignments";
import VerifyAccounts from "./pages/VerifyAccounts";
import Levels from "./components/tutorials/Levels";
import Files from "./components/tutorials/Files";
import Settings from "./components/tutorials/Settings";

import { useAuth } from "./context/useAuth";
import { Toaster } from "sonner";
import RequireAuth from "./components/guards/RequireAuth";
import RequireModerator from "./components/guards/RequireModerator";
import RequireAdmin from "./components/guards/RequireAdmin";
import Tutorial from "./components/tutorials/Tutorial";
import { Mode } from "./components/tutorials/Mode";
import { ModeGuard } from "./components/tutorials/ModeGuard";

function App() {
  const { user } = useAuth();

  return (
    <>
      <Toaster />
      <BrowserRouter>
        <div className="flex flex-col h-screen w-full relative">
          <Navbar />
          <div className="flex-1 w-full h-full">
            <Routes>
              <Route path="/" element={<Navigate to="/tutorials" replace />} />

              {/* Public routes */}
              <Route path="/about" element={<About />} />
              <Route path="/tutorials" element={<Tutorials />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
<Route path="/leaderboard/tutorials" element={<Leaderboard />} />

              {/* Tutorial detail with nested mode routes */}
              <Route path="/tutorials/:tutorialId" element={<Tutorial />}>
                <Route element={<ModeGuard />}>
                  <Route path=":mode" element={<Mode />}>
                    <Route path="levels/:levelId?" element={<Levels />} />
                    <Route path="files" element={<Files />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Route>
              </Route>

              {/* Login / Signup */}
              <Route
                path="/login"
                element={user ? <Navigate to="/tutorials" replace /> : <Login />}
              />
              <Route
                path="/sign-up"
                element={user ? <Navigate to="/tutorials" replace /> : <Signup />}
              />

              {/* Protected route */}
              <Route
                path="/my-account"
                element={<RequireAuth><MyAccount /></RequireAuth>}
              />

              {/* Admin routes */}
              <Route
                path="/membership-options/assignments"
                element={<RequireModerator><Assignments /></RequireModerator>}
              />
              <Route
                path="/membership-options/verify-accounts"
                element={<RequireAdmin><VerifyAccounts /></RequireAdmin>}
              />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </>
  );
}

export default App;