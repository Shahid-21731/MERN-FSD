import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ErrorMessage } from '../components/FormParts';
import { useAuth } from '../context/AuthContext';
import { getErrorDetails } from '../utils/validators';

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(null);
  const [refreshed, setRefreshed] = useState(false);
  const navigate = useNavigate();
  const signOut = async () => {
    setBusy('logout');
    let message;
    try { await logout(); } catch (err) { if (!err.response) message = getErrorDetails(err).message; }
    finally { navigate('/login', { replace: true, state: message ? { message } : null }); }
  };
  const refresh = async () => {
    setBusy('reload'); setError(null); setRefreshed(false);
    try { await reloadProfile(); setRefreshed(true); }
    catch (err) { if (err.response?.status !== 401) setError(getErrorDetails(err)); }
    finally { setBusy(''); }
  };
  const fields = [['Full name', user?.name], ['Email address', user?.email], ['Age', user?.age], ['Account role', user?.role]];
  return <main className="dashboard"><div className="dashboard-heading"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>{user?.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1><p>Welcome back, {user?.name}. Here’s your account at a glance.</p></div><button className="text-button" onClick={signOut} disabled={Boolean(busy)}>{busy === 'logout' ? 'Signing out...' : 'Sign out'} <span aria-hidden="true">↗</span></button></div>
    <section className="profile-card"><div className="profile-top"><div><span className="eyebrow">ACCOUNT DETAILS</span><h2>Your profile</h2><p>Your details are securely provided by your account.</p></div><div className="avatar" aria-hidden="true">{user?.name?.trim().charAt(0).toUpperCase() || 'U'}</div></div>
      <ErrorMessage error={error} />{refreshed && <div className="notice success" role="status">Profile updated.</div>}
      <dl className="profile-grid">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? '—'}</dd></div>)}</dl>
      <div className="profile-bottom"><p><span className="status-dot" /> Signed in securely</p><button className="secondary-button" onClick={refresh} disabled={Boolean(busy)}>{busy === 'reload' ? 'Refreshing...' : '↻  Reload profile'}</button></div>
    </section><p className="dashboard-note">Your account, all in one place.</p>
  </main>;
}
