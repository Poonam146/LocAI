import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_USER } from '../data/mockData';

const USERS_STORAGE_KEY = 'locai_users';
const CURRENT_USER_KEY = 'locai_current_user';

const AuthContext = createContext(null);

const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore malformed storage
  }

  // Seed with default demo user so existing demo credentials work out of the box
  const defaultUsers = [
    {
      id: 'demo-user-1',
      name: MOCK_USER.name,
      email: MOCK_USER.email.toLowerCase(),
      password: 'password123',
      role: MOCK_USER.role || 'Local Explorer',
      savedCount: MOCK_USER.savedCount ?? 8,
      tripsCount: MOCK_USER.tripsCount ?? 3,
      createdAt: new Date().toISOString(),
    },
  ];
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
  } catch {
    // Ignore storage quota errors
  }
  return defaultUsers;
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

const getStoredSessionUser = () => {
  try {
    const localRaw = localStorage.getItem(CURRENT_USER_KEY);
    if (localRaw) return JSON.parse(localRaw);

    const sessionRaw = sessionStorage.getItem(CURRENT_USER_KEY);
    if (sessionRaw) return JSON.parse(sessionRaw);
  } catch {
    // Ignore malformed storage
  }
  return null;
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredSessionUser());

  useEffect(() => {
    // Ensure seeded users exist on mount
    getStoredUsers();
  }, []);

  const persistSession = (safeUser, rememberMe = true) => {
    setUser(safeUser);
    const serialized = JSON.stringify(safeUser);
    if (rememberMe) {
      localStorage.setItem(CURRENT_USER_KEY, serialized);
      sessionStorage.removeItem(CURRENT_USER_KEY);
    } else {
      sessionStorage.setItem(CURRENT_USER_KEY, serialized);
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  };

  const login = ({ email, password, rememberMe = true }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (!matchedUser) {
      return {
        success: false,
        error: 'No account found with this email. Please create an account first.',
      };
    }

    if (matchedUser.password !== password) {
      return {
        success: false,
        error: 'Incorrect password. Please try again.',
      };
    }

    const safeUser = sanitizeUser(matchedUser);
    persistSession(safeUser, rememberMe);
    return { success: true, user: safeUser };
  };

  const register = ({ fullName, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();
    const users = getStoredUsers();

    const existingUser = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (existingUser) {
      return {
        success: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: trimmedName,
      email: normalizedEmail,
      password,
      role: 'Local Explorer',
      savedCount: 0,
      tripsCount: 0,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);

    const safeUser = sanitizeUser(newUser);
    persistSession(safeUser, true);
    return { success: true, user: safeUser };
  };

  const socialLogin = (provider) => {
    const normalizedProvider = provider.toLowerCase();
    const email = `${normalizedProvider}.explorer@locai.demo`;
    const users = getStoredUsers();
    let matchedUser = users.find((u) => u.email === email);

    if (!matchedUser) {
      matchedUser = {
        id: `social-${normalizedProvider}-${Date.now()}`,
        name: `${provider} Explorer`,
        email,
        password: '',
        role: 'Local Explorer',
        provider,
        savedCount: 0,
        tripsCount: 0,
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, matchedUser]);
    }

    const safeUser = sanitizeUser(matchedUser);
    persistSession(safeUser, true);
    return { success: true, user: safeUser };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
    sessionStorage.removeItem(CURRENT_USER_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        socialLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
