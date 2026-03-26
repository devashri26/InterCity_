import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    // If we don't have a token, don't allow stale user data to keep protected routes open.
    if (!token) {
      if (u) localStorage.removeItem('user');
      return null;
    }
    return u ? JSON.parse(u) : null;
  });

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem(
      'user',
      JSON.stringify({
        name: data.name,
        role: data.role,
        userId: data.userId,
        email: data.email,
      })
    );
    setUser({ name: data.name, role: data.role, userId: data.userId, email: data.email });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
