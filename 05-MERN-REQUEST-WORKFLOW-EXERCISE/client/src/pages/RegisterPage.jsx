import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import * as authApi from "../api/authApi";
import { getErrorInfo } from "../api/axiosClient";
import Message from "../components/Message";
import { validateRegister } from "../utils/validators";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null); // { message, errors }
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (busyRef.current) return;
    setError(null);
    const errs = validateRegister(form);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return; // invalid: no request
    busyRef.current = true;
    setBusy(true);
    try {
      // no role field: the backend always creates a USER
      await authApi.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      });
      navigate("/login", { replace: true, state: { message: "Registration successful. Please log in." } });
    } catch (err) {
      const info = getErrorInfo(err);
      setError({ message: info.message, errors: info.errors });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const field = (name, label, type = "text") => (
    <label>
      {label}
      <input id={name} name={name} type={type} placeholder={label} value={form[name]} onChange={change} />
      {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
    </label>
  );

  return (
    <div className="container">
      <h1>Register</h1>
      <Message type="error" text={error?.message} errors={error?.errors} />
      <form onSubmit={submit} noValidate>
        {field("name", "Name")}
        {field("email", "Email", "email")}
        {field("password", "Password", "password")}
        {field("age", "Age", "number")}
        <button type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Register"}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
