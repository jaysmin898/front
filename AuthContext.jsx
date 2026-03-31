import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]                   = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole]                   = useState(null);
  const [loading, setLoading]             = useState(true); // ✅ loading until token verified

  // ✅ On mount — verify stored token with backend, restore session
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('fitpeak-token');
      console.log('[AUTH Session Restore] Token from localStorage:', token ? `${token.substring(0, 20)}...` : 'NONE');
      if (!token) {
        console.log('[AUTH Session Restore] No token found, skipping restore');
        setLoading(false);
        return;
      }
      try {
        console.log('[AUTH Session Restore] Attempting to restore session with token...');
        // ✅ Hit /dashboard to get full user profile using stored token
        const res = await api.get('/dashboard');
        const userData = res.data;
        console.log('[AUTH Session Restore] ✓ Successfully restored session');
        setUser(userData);
        setRole(userData.role);
        setIsAuthenticated(true);
      } catch (err) {
        // Token expired or invalid — clear everything
        console.error('[AUTH Session Restore] ❌ Session restore failed:', err);
        localStorage.removeItem('fitpeak-token');
        setUser(null);
        setRole(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  // ✅ Login — call backend, store token, set user state
  const login = useCallback(async (email, password, userRole) => {
    console.log('[AUTH Login] Starting login with:', { email, userRole });
    try {
      const res = await authAPI.login({ email, password, role: userRole });
      console.log('[AUTH Login] Response received:', {
        status: res.status,
        dataKeys: Object.keys(res.data),
        data: res.data,
      });
      
      // ✅ FIX: Use camelCase because axios response interceptor converts snake_case → camelCase
      const { accessToken, user: userData } = res.data;
      console.log('[AUTH Login] Destructured response:', {
        tokenExists: !!accessToken,
        tokenPreview: accessToken ? `${accessToken.substring(0, 30)}...` : null,
        userDataExists: !!userData,
      });

      if (!accessToken) {
        throw new Error('No accessToken in response');
      }

      console.log('[AUTH Login] Storing token in localStorage...');
      localStorage.setItem('fitpeak-token', accessToken);
      console.log('[AUTH Login] ✓ Token stored, verifying...');
      
      const storedToken = localStorage.getItem('fitpeak-token');
      console.log('[AUTH Login] Verification:', {
        stored: !!storedToken,
        matches: storedToken === accessToken,
        preview: storedToken ? `${storedToken.substring(0, 30)}...` : null,
      });

      setUser(userData);
      setRole(userData.role);
      setIsAuthenticated(true);
      
      console.log('[AUTH Login] ✓ Authentication state updated');
      return userData;
    } catch (error) {
      console.error('[AUTH Login] ❌ Login failed:', error);
      throw error;
    }
  }, []);

  // ✅ Register — call backend only (do NOT set authenticated to true)
  const register = useCallback(async (payload) => {
    console.log('[AUTH Register] Starting registration...');
    try {
      const res = await authAPI.register(payload);
      console.log('[AUTH Register] Response received:', {
        dataKeys: Object.keys(res.data),
      });
      
      console.log('[AUTH Register] ✓ Registration successful');
      return res.data;
    } catch (error) {
      console.error('[AUTH Register] ❌ Registration failed:', error);
      throw error;
    }
  }, []);

  // ✅ Logout — clear token and all state
  const logout = useCallback(() => {
    localStorage.removeItem('fitpeak-token');
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
  }, []);

  // ✅ Update user profile in state after profile edits
  const updateUserState = useCallback((updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      role,
      loading,       // ✅ expose loading so ProtectedRoute can wait
      login,
      register,
      logout,
      updateUserState,
    }}>
      {/* ✅ Don't render children until session is restored */}
      {!loading ? children : (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
