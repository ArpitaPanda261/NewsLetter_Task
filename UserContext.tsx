import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { AuthResponse } from './types';

interface UserContextValue {
  user: AuthResponse | null;
  token: string | null;
  setUserAndToken: (user: AuthResponse | null, token?: string | null) => void;
  logout: () => void;
}

export const UserContext = createContext<UserContextValue>({
  user: null,
  token: null,
  setUserAndToken: () => {},
  logout: () => {},
});

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('newsletter_user');
      const savedToken = localStorage.getItem('newsletter_token');
      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedToken) setToken(savedToken);
    } catch (e) {
      // ignore
    }
  }, []);

  const setUserAndToken = (u: AuthResponse | null, t: string | null = null) => {
    setUser(u);
    setToken(t);
    try {
      if (u) localStorage.setItem('newsletter_user', JSON.stringify(u));
      else localStorage.removeItem('newsletter_user');

      if (t) localStorage.setItem('newsletter_token', t);
      else localStorage.removeItem('newsletter_token');
    } catch (e) {
      // ignore
    }
  };

  const logout = () => setUserAndToken(null, null);

  return (
    <UserContext.Provider value={{ user, token, setUserAndToken, logout }}>
      {children}
    </UserContext.Provider>
  );
};
