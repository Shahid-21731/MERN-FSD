import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getProfile, loginUser, logoutUser, registerUser } from '../api/authApi';
import { setSessionExpiredHandler } from '../api/axiosClient';
import { getErrorDetails } from '../utils/validators';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [sessionError, setSessionError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus('guest');
      navigate('/login', { replace: true, state: { message: 'Session expired. Please log in again.' } });
    });
    getProfile(true).then(response => {
      if (active) { setUser(response.data.data); setStatus('authenticated'); }
    }).catch(error => {
      if (active) {
        setUser(null);
        setStatus('guest');
        if (error.response?.status !== 401) setSessionError(getErrorDetails(error).message);
      }
    });
    return () => { active = false; setSessionExpiredHandler(undefined); };
  }, [navigate]);

  const login = async credentials => {
    const response = await loginUser(credentials);
    setSessionError('');
    setUser(response.data.data);
    setStatus('authenticated');
  };
  const logout = async () => {
    try { await logoutUser(); } finally { setUser(null); setStatus('guest'); }
  };
  const reloadProfile = async () => {
    const response = await getProfile();
    setUser(response.data.data);
  };

  return <AuthContext.Provider value={{ user, status, sessionError, login, logout, reloadProfile, register: registerUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
