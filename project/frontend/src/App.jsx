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

import { useAuth } from "./context/AuthContext";
import { Toaster } from "sonner";
import RequireAuth from "./components/guards/RequireAuth";
import RequireModerator from "./components/guards/RequireModerator";
import RequireAdmin from "./components/guards/RequireAdmin";

function App() {
  const { user } = useAuth();

  return (
    <>
      <Toaster />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/tutorials" replace />} />

          {/* Public routes */}
          <Route path="/about" element={<About />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/leaderboard" element={<Leaderboard />} />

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
      </BrowserRouter>
    </>
  );
}

export default App;