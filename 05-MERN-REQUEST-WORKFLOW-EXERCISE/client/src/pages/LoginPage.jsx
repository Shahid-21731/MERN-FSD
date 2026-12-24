import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { getErrorInfo } from "../api/axiosClient";
import Message from "../components/Message";
import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../utils/validators";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const note = location.state; // { message, type } from register or the 401 interceptor
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (busyRef.current) return;
    setError(null);
    const errs = validateLogin(form);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorInfo(err).message); // 404 and 401 messages differ on purpose
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h1>Login</h1>
      {!error && <Message type={note?.type || "success"} text={note?.message} />}
      <Message type="error" text={error} />
      <form onSubmit={submit} noValidate>
        <label>
          Email
          <input id="email" name="email" type="email" placeholder="Email" autoComplete="username" value={form.email} onChange={change} />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </label>
        <label>
          Password
          <input id="password" name="password" type="password" placeholder="Password" autoComplete="current-password" value={form.password} onChange={change} />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </label>
        <button type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Login"}
        </button>
      </form>
      <p>
        New here? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
