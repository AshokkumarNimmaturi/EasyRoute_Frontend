import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api';

export const AuthContext = createContext(null);

/* global __FRONTEND_BOOT_ID__ */
const FRONTEND_BOOT_ID = typeof __FRONTEND_BOOT_ID__ !== 'undefined' ? __FRONTEND_BOOT_ID__ : 'dev';

const isPublicAuthOrHomePath = (pathname) =>
  pathname === '/' || pathname.endsWith('/login') || pathname.endsWith('/register');

const clearStoredSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('frontendBootId');
};

const isJwtExpired = (jwtToken) => {
  try {
    const parts = jwtToken.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const forceLogoutToHome = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
    if (!isPublicAuthOrHomePath(window.location.pathname)) {
      window.location.replace('/');
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedBootId = localStorage.getItem('frontendBootId');

    // If frontend server restarted or no valid non-expired local session exists, log out cleanly
    if (!storedToken || !storedUser || storedBootId !== FRONTEND_BOOT_ID || isJwtExpired(storedToken)) {
      let redirecting = false;
      if (storedToken || storedUser || storedBootId) {
        redirecting = forceLogoutToHome();
      }
      if (!redirecting) {
        setLoading(false);
      }
      return () => { cancelled = true; };
    }

    let parsed;
    try {
      parsed = JSON.parse(storedUser);
    } catch {
      const redirecting = forceLogoutToHome();
      if (!redirecting) {
        setLoading(false);
      }
      return () => { cancelled = true; };
    }

    let redirecting = false;
    api.get('/auth/me')
      .then((res) => {
        if (cancelled) return;
        const profile = res.data?.data;
        if (!profile) {
          redirecting = forceLogoutToHome();
          return;
        }
        const synced = {
          ...parsed,
          id: profile.id || parsed.id,
          userCode: profile.userCode || parsed.userCode,
          name: profile.name || parsed.name,
          email: profile.email || parsed.email,
          role: profile.role || parsed.role,
          profilePhotoUrl: profile.profilePhotoUrl ?? parsed.profilePhotoUrl,
        };
        setToken(storedToken);
        setUser(synced);
        localStorage.setItem('user', JSON.stringify(synced));
      })
      .catch(() => {
        if (!cancelled) {
          // Backend stopped or restarted (new serverBootId -> 401): clear session and send to home
          redirecting = forceLogoutToHome();
        }
      })
      .finally(() => {
        if (!cancelled && !redirecting) {
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [forceLogoutToHome]);

  useEffect(() => {
    if (!token) return undefined;

    const revalidateActiveSession = () => {
      const currentToken = localStorage.getItem('token');
      const currentBootId = localStorage.getItem('frontendBootId');
      if (!currentToken || currentBootId !== FRONTEND_BOOT_ID || isJwtExpired(currentToken)) {
        forceLogoutToHome();
        return;
      }
      api.get('/auth/me').catch(() => {
        forceLogoutToHome();
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        revalidateActiveSession();
      }
    };

    window.addEventListener('focus', revalidateActiveSession);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('focus', revalidateActiveSession);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [token, forceLogoutToHome]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const authData = response.data.data; // AuthResponse

      const userProfile = {
        id: authData.id,
        userCode: authData.userCode,
        name: authData.name,
        email: authData.email,
        role: authData.role,
      };

      setToken(authData.token);
      setUser(userProfile);

      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(userProfile));
      localStorage.setItem('frontendBootId', FRONTEND_BOOT_ID);

      return userProfile;
    } catch (error) {
      throw (error.errors && error.errors.length > 0 && error.errors[0]?.message) || error.message || 'Login failed';
    }
  };

  const register = async (name, email, phone, password, role) => {
    try {
      await api.post('/auth/register', { name, email, phone, password, role });
    } catch (error) {
      const fieldErrors = {};
      if (Array.isArray(error?.errors)) {
        for (const item of error.errors) {
          if (item?.field && item?.message && !fieldErrors[item.field]) {
            fieldErrors[item.field] = item.message;
          }
        }
      }
      const message =
        (error?.errors && error.errors.length > 0 && error.errors[0]?.message) ||
        error?.message ||
        'Registration failed';
      const lowerMsg = String(message).toLowerCase();
      if (!fieldErrors.email && lowerMsg.includes('email')) {
        fieldErrors.email = message;
      }
      if (!fieldErrors.phone && lowerMsg.includes('phone')) {
        fieldErrors.phone = message;
      }
      throw { message, fieldErrors };
    }
  };

  const logout = () => {
    if (localStorage.getItem('token')) {
      api.post('/auth/logout').catch(() => { });
    }
    setToken(null);
    setUser(null);
    clearStoredSession();
  };

  const updateProfile = (profileData) => {
    const updated = { ...user, ...profileData };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
