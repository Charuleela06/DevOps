import React from 'react';
import { setAuthToken, getAuthToken } from './api';

export const AuthContext = React.createContext(null);

export function useAuth() {
  return React.useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [token, setToken] = React.useState(getAuthToken());
  const isAuthenticated = Boolean(token);

  const login = (newToken) => {
    setAuthToken(newToken);
    setToken(newToken);
  };

  const logout = () => {
    setAuthToken('');
    setToken('');
  };

  const value = React.useMemo(
    () => ({ token, isAuthenticated, login, logout }),
    [token, isAuthenticated]
  );

  return React.createElement(AuthContext.Provider, { value }, children);
}
