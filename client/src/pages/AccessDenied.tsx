import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";


export default function AccessDenied() {
  const { logout } = useAuth();
  return (
    <main className="access-denied-page">
      <div className="access-denied-card">
        <ShieldAlert size={48} />

        <h1>Access Restricted</h1>

        <p>
          You do not have permission to access the EDMO 360
          Campaign Planner.
        </p>

                     <Link to="/login" onClick={logout}>Return to Login</Link>
      </div>
    </main>
  );
}
