import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

export default function ProtectedRoute() {
  const { status } = useAuth();
  if (status === "loading") return <Loading text="Checking session..." />;
  if (status !== "authenticated") return <Navigate to="/login" replace />;
  return <Outlet />;
}
