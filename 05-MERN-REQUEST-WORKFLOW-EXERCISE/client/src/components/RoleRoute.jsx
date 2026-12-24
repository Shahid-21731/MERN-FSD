import { Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";

// Only improves the experience: the backend enforces every rule.
export default function RoleRoute({ role }) {
  const { user } = useAuth();
  return user?.role === role ? <Outlet /> : <NotAllowedPage />;
}
