import React, { createContext, useContext, useState, useEffect } from 'react';
import { registerApi, loginApi, adminLoginApi, getMeApi, getUserProgressApi } from '../services';

/**
 * React Context for Authentication & Global User State Management
 * 
 * Provides global state:
 * - user: Currently authenticated user object (name, email, role, solvedQuestions)
 * - token: Active JWT token string from localStorage
 * - progressData: Real-time user progress analytics (accuracy, streak, difficulty breakdown)
 * - isAuthenticated: Boolean status flag
 * - streakCount: Active consecutive coding streak days
 * - loading: Initial authentication verification state
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Helper function: Fetch user progress analytics from backend API
   */
  const fetchProgress = async () => {
    if (!localStorage.getItem('token')) return null;
    try {
      const data = await getUserProgressApi();
      if (data?.success && data?.progress) {
        setProgressData(data.progress);
        return data.progress;
      }
    } catch (err) {
      console.warn('[AuthContext] Failed to fetch user progress analytics:', err);
    }
    return null;
  };

  /**
   * Effect 1: Verify existing session token on application load / page refresh
   */
  useEffect(() => {
    let isMounted = true;

    const verifyExistingSession = async () => {
      const savedToken = localStorage.getItem('token');
      if (!savedToken) {
        if (isMounted) {
          setUser(null);
          setToken(null);
          setProgressData(null);
          setLoading(false);
        }
        return;
      }

      try {
        // Fetch user profile and progress analytics in parallel for fast session initialization
        const [data, pData] = await Promise.all([
          getMeApi(),
          getUserProgressApi().catch((err) => {
            console.warn('[AuthContext] Async progress fetch warning:', err);
            return null;
          }),
        ]);

        if (isMounted) {
          setUser(data.user);
          setToken(savedToken);
          if (pData?.success && pData?.progress) {
            setProgressData(pData.progress);
          }
          setLoading(false);
        }
      } catch (err) {
        console.warn('[AuthContext] Session token invalid or expired. Logging out.');
        localStorage.removeItem('token');
        if (isMounted) {
          setUser(null);
          setToken(null);
          setProgressData(null);
          setLoading(false);
        }
      }
    };

    verifyExistingSession();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Effect 2: Real-time block detection listener & interval check
   * Immediately updates UI state if account gets suspended by an admin
   */
  useEffect(() => {
    const handleUserBlocked = () => {
      console.warn('[AuthContext] User account block detected.');
      setUser((prev) => (prev ? { ...prev, isBlocked: true } : prev));
    };

    window.addEventListener('user-blocked-event', handleUserBlocked);

    let intervalId;
    if (token && user && user.role !== 'admin' && !user.isBlocked) {
      intervalId = setInterval(async () => {
        try {
          const res = await getMeApi();
          if (res?.user?.isBlocked) {
            setUser((prev) => (prev ? { ...prev, isBlocked: true } : prev));
          }
        } catch (err) {
          if (err.response?.status === 403) {
            setUser((prev) => (prev ? { ...prev, isBlocked: true } : prev));
          }
        }
      }, 30000);
    }

    return () => {
      window.removeEventListener('user-blocked-event', handleUserBlocked);
      if (intervalId) clearInterval(intervalId);
    };
  }, [token, user?.role, user?.isBlocked]);

  /**
   * User Login action handler
   */
  const login = async (email, password) => {
    setError(null);
    try {
      const data = await loginApi({ email, password });
      if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        await fetchProgress();
      }
      return data;
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Login failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  /**
   * Admin Login action handler
   */
  const adminLogin = async (email, password) => {
    setError(null);
    try {
      const data = await adminLoginApi({ email, password });
      if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        await fetchProgress();
      }
      return data;
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Admin login failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  /**
   * User Registration action handler
   */
  const register = async (name, email, password) => {
    setError(null);
    try {
      const data = await registerApi({ name, email, password });
      if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        await fetchProgress();
      }
      return data;
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Registration failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  /**
   * Logout action handler: clears localStorage token and resets state
   */
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
    setProgressData(null);
    setError(null);
  };

  /**
   * Refresh user profile & analytics from backend API (e.g. after solving a question)
   */
  const refreshUser = async () => {
    if (!localStorage.getItem('token')) return;
    try {
      const data = await getMeApi();
      if (data?.user) {
        setUser(data.user);
      }
      await fetchProgress();
    } catch (err) {
      console.warn('[AuthContext] Failed to refresh user profile:', err);
    }
  };

  const isAuthenticated = Boolean(user && token);
  const streakCount = progressData?.currentStreak ?? 0;
  const longestStreak = progressData?.longestStreak ?? 0;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        progressData,
        streakCount,
        longestStreak,
        loading,
        error,
        login,
        adminLogin,
        register,
        logout,
        refreshUser,
        fetchProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom Hook: Consume AuthContext in components
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
