import { createContext, useContext, useState, useEffect } from 'react';

// Create the context
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Run once when the app loads
  useEffect(() => {
    // Check if there is a saved session in the browser
    const savedUser = localStorage.getItem('gem_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Called from LoginPage.js or VerifyEmailPage.js
  const login = (userData, token) => {
    localStorage.setItem('gem_token', token);
    localStorage.setItem('gem_user', JSON.stringify(userData));
    setUser(userData);
  };

  // Called from Navbar.js
  const logout = () => {
    localStorage.removeItem('gem_token');
    localStorage.removeItem('gem_user');
    setUser(null);
  };

  // Prevent the app from flashing the logged-out state before checking local storage
  if (loading) return null; 

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to make importing easier in your components
export const useAuth = () => useContext(AuthContext);