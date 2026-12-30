import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import AccessDenied from "./pages/AccessDenied";
import Dashboard from "./pages/Dashboard";
import CreateCampaign from "./pages/CreateCampaign";
import Recommendations from "./pages/Recommendations";
import Assets from "./pages/Assets";

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

function App() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <Login />
          )
        }
      />

      {/* Access denied */}
      <Route
        path="/access-denied"
        element={<AccessDenied />}
      />

      {/* Marketing-only protected pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/campaigns/new" element={<CreateCampaign />} />

        {/* Campaign recommendations */}
        <Route
          path="/campaigns/:id/recommendations"
          element={<Recommendations />}
        />
        <Route path="/campaigns/:id/assets" element={<Assets />} />
      </Route>
      

      {/* Unknown routes */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              !isAuthenticated
                ? "/login"
                : user?.role === "marketing"
                  ? "/"
                  : "/access-denied"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;