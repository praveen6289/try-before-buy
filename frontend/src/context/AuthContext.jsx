import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tbb_token') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    axiosClient
      .get('/auth/profile')
      .then(function (response) {
        setUser(response.data.data);
      })
      .catch(function () {
        localStorage.removeItem('tbb_token');
        setToken('');
        setUser(null);
      })
      .finally(function () {
        setLoading(false);
      });
  }, [token]);

  function persistAuth(authToken, authUser) {
    localStorage.setItem('tbb_token', authToken);
    setToken(authToken);
    setUser(authUser);
  }

  function login(payload) {
    return axiosClient.post('/auth/login', payload).then(function (response) {
      persistAuth(response.data.data.token, response.data.data.user);
      return response.data;
    });
  }

  function register(payload) {
    return axiosClient.post('/auth/register', payload).then(function (response) {
      persistAuth(response.data.data.token, response.data.data.user);
      return response.data;
    });
  }

  function logout() {
    localStorage.removeItem('tbb_token');
    setToken('');
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
