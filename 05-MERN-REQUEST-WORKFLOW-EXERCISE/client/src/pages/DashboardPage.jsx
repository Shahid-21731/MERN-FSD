import { useState } from "react";
import { Link } from "react-router";
import { getErrorInfo } from "../api/axiosClient";
import Message from "../components/Message";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    setError("");
    setBusy(true);
    try {
      await reloadProfile(); // a 401 here is handled by the interceptor (log out, go to /login)
    } catch (err) {
      const info = getErrorInfo(err);
      if (info.status !== 401) setError(info.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h1>{user.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}</h1>
      <Message type="error" text={error} />
      <dl>
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Age</dt>
        <dd>{user.age}</dd>
        <dt>Role</dt>
        <dd>{user.role}</dd>
      </dl>
      <div className="row">
        <Link to="/requests">Requests</Link> {/* REQUESTS_LINK */}
        <button type="button" className="secondary" onClick={reload} disabled={busy}>
          Reload profile
        </button>
        <button type="button" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}
