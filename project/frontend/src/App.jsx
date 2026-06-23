import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";

import About from "./pages/About";
import Leaderboard from "./pages/Leaderboard";
import Login from "./pages/Login";
import MyAccount from "./pages/MyAccount";
import Signup from "./pages/Signup";
import Tutorials from "./pages/Tutorials";

import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  return (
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
          path="/signup"
          element={user ? <Navigate to="/tutorials" replace /> : <Signup />}
        />

        {/* Protected route */}
        <Route
          path="/my-account"
          element={user ? <MyAccount /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;