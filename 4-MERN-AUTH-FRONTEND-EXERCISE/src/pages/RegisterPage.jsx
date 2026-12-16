import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AuthLayout, ErrorMessage, Field } from '../components/FormParts';
import { useAuth } from '../context/AuthContext';
import { getErrorDetails, validateRegister } from '../utils/validators';

export default function RegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '', age: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const { register, sessionError } = useAuth();
  const navigate = useNavigate();
  const update = event => setValues({ ...values, [event.target.name]: event.target.value });
  const submit = async event => {
    event.preventDefault();
    if (submitting.current) return;
    setServerError(null);
    const nextErrors = validateRegister(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    submitting.current = true; setBusy(true);
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password, age: Number(values.age) });
      navigate('/login', { replace: true, state: { message: 'Registration successful. Please log in.' } });
    } catch (error) { setServerError(getErrorDetails(error)); }
    finally { submitting.current = false; setBusy(false); }
  };
  return <AuthLayout eyebrow="GET STARTED" title="Create your account" description="A few details and you’ll be ready to go." footer={<>Already have an account? <Link to="/login">Sign in <span aria-hidden="true">→</span></Link></>}>
    {sessionError && !serverError && <div className="notice error" role="alert">{sessionError}</div>}
    <ErrorMessage error={serverError} />
    <form onSubmit={submit} noValidate>
      <Field label="Full name" name="name" autoComplete="name" placeholder="Your name" value={values.name} onChange={update} error={errors.name} />
      <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={update} error={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" value={values.password} onChange={update} error={errors.password} />
      <p className="field-hint">8+ characters with uppercase, lowercase &amp; a symbol.</p>
      <Field label="Age" name="age" type="number" min="18" step="1" placeholder="18 or older" value={values.age} onChange={update} error={errors.age} />
      <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Please wait...' : <>Create account <span aria-hidden="true">→</span></>}</button>
    </form>
  </AuthLayout>;
}
