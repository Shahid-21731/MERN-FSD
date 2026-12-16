import { Navigate, Route, Routes } from 'react-router';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function Home() {
  const { status } = useAuth();
  if (status === 'loading') return <div className="session-check" role="status">Checking session...</div>;
  return <Navigate to={status === 'authenticated' ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return <><header className="site-header"><a className="brand" href="/"><span className="brand-mark">m<span>.</span></span><span>member<span className="brand-light">space</span></span></a><span className="header-label"><span className="status-dot" /> YOUR ACCOUNT SPACE</span></header><Routes>
    <Route path="/" element={<Home />} />
    <Route element={<PublicOnlyRoute />}><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /></Route>
    <Route element={<ProtectedRoute />}><Route path="/dashboard" element={<DashboardPage />} /></Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes><footer className="site-footer"><span>© {new Date().getFullYear()} Memberspace</span><span>MADE FOR YOU <span aria-hidden="true">✳</span></span></footer></>;
}
