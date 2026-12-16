import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AuthLayout, ErrorMessage, Field } from '../components/FormParts';
import { useAuth } from '../context/AuthContext';
import { getErrorDetails, validateLogin } from '../utils/validators';

export default function LoginPage() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const { login, sessionError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const update = event => setValues({ ...values, [event.target.name]: event.target.value });
  const submit = async event => {
    event.preventDefault();
    if (submitting.current) return;
    setServerError(null);
    const nextErrors = validateLogin(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    submitting.current = true; setBusy(true);
    try { await login({ email: values.email.trim(), password: values.password }); navigate('/dashboard', { replace: true }); }
    catch (error) { setServerError(getErrorDetails(error)); }
    finally { submitting.current = false; setBusy(false); }
  };
  return <AuthLayout eyebrow="WELCOME BACK" title="Sign in to your account" description="Good to see you again. Enter your details to continue." footer={<>New here? <Link to="/register">Create an account <span aria-hidden="true">→</span></Link></>}>
    {location.state?.message && <div className="notice success" role="status">{location.state.message}</div>}
    {sessionError && !serverError && <div className="notice error" role="alert">{sessionError}</div>}
    <ErrorMessage error={serverError} />
    <form onSubmit={submit} noValidate>
      <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={update} error={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={values.password} onChange={update} error={errors.password} />
      <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Please wait...' : <>Sign in <span aria-hidden="true">→</span></>}</button>
    </form>
  </AuthLayout>;
}
