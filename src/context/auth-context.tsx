import { createContext, useContext, useState, type ReactNode } from 'react';

export const MOCK_CREDENTIALS = { email: 'demo@pennywise.app', password: 'PennyWise123!' };

type AuthContextValue = {
  isLoggedIn: boolean;
  signIn: (email: string, password: string) => boolean;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  function signIn(email: string, password: string) {
    const matches = email === MOCK_CREDENTIALS.email && password === MOCK_CREDENTIALS.password;
    if (matches) setIsLoggedIn(true);
    return matches;
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, signIn, signOut: () => setIsLoggedIn(false) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
