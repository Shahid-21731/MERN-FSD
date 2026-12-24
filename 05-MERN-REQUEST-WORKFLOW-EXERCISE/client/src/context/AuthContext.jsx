import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import * as authApi from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);

const unwrap = (res) => res.data.data.user || res.data.data;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authenticated | guest
  const statusRef = useRef("loading");
  const navigate = useNavigate();

  const apply = (nextUser, nextStatus) => {
    statusRef.current = nextStatus;
    setUser(nextUser);
    setStatus(nextStatus);
  };

  // Session restore: the cookie is httpOnly, so ask the server who we are.
  useEffect(() => {
    let alive = true;
    authApi
      .me({ skipAuthRedirect: true }) // a 401 here just means "guest"
      .then((res) => alive && apply(unwrap(res), "authenticated"))
      .catch(() => alive && apply(null, "guest"));
    return () => {
      alive = false;
    };
  }, []);

  // 401 on any later call: log out and go to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (statusRef.current !== "authenticated") return;
      apply(null, "guest");
      navigate("/login", { replace: true, state: { message: "Session expired. Please log in again.", type: "error" } });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    apply(unwrap(res), "authenticated");
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // even if the call fails (for example 401) we still clear the state
    } finally {
      apply(null, "guest");
      navigate("/login", { replace: true });
    }
  };

  const reloadProfile = async () => {
    const res = await authApi.me();
    setUser(unwrap(res));
  };

  return (
    <AuthContext.Provider value={{ user, status, login, logout, reloadProfile }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
