import React, {
  createContext, useContext, useState,
  useEffect, useCallback
} from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const FitnessContext = createContext();

export const FitnessProvider = ({ children }) => {
  const { user: authUser, isAuthenticated } = useAuth();
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch full dashboard data from backend on mount / login
  useEffect(() => {
    const fetchDashboard = async () => {
      console.log('[FITNESS] useEffect triggered | isAuthenticated:', isAuthenticated);
      if (!isAuthenticated) {
        console.log('[FITNESS] User not authenticated, skipping dashboard fetch');
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        console.log('[FITNESS] Fetching dashboard data...');
        const res = await api.get('/dashboard');
        console.log('[FITNESS] ✓ Dashboard data fetched successfully');
        setUser(res.data);
      } catch (err) {
        console.error('[FITNESS] ❌ Failed to fetch dashboard:', err);
        if (err.response?.status === 401) {
          console.error('[FITNESS] ❌ Got 401 Unauthorized - token may be invalid or expired');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [isAuthenticated]);

  // ✅ Update profile — persist to backend
  const updateProfile = useCallback(async (updatedData) => {
    if (!user?.id) return;
    try {
      const res = await api.put(`/users/${user.id}`, updatedData);
      setUser(prev => ({ ...prev, ...res.data }));
    } catch (err) {
      console.error('Failed to update profile:', err);
      throw err;
    }
  }, [user?.id]);

  // ✅ Add calories — update locally (synced on next dashboard fetch)
  const addCalories = useCallback((amount) => {
    setUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        caloriesConsumed: Math.max(0, (prev.caloriesConsumed || 0) + amount),
      };
    });
  }, []);

  // ✅ Update macros — update locally
  const updateMacros = useCallback((delta) => {
    setUser(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        macros: {
          protein: Math.max(0, (prev.macros?.protein || 0) + (delta.protein || 0)),
          carbs:   Math.max(0, (prev.macros?.carbs   || 0) + (delta.carbs   || 0)),
          fats:    Math.max(0, (prev.macros?.fats    || 0) + (delta.fats    || 0)),
        },
      };
    });
  }, []);

  // ✅ Add progress — persist to backend
  const addProgress = useCallback(async (amount) => {
    if (!user?.id) return;
    try {
      const newProgress = Math.min(100, (user.overallProgress || 0) + amount);
      await api.put(`/users/${user.id}`, { overall_progress: newProgress });
      setUser(prev => ({
        ...prev,
        overallProgress: newProgress,
      }));
    } catch (err) {
      console.error('Failed to update progress:', err);
    }
  }, [user?.id, user?.overallProgress]);

  return (
    <FitnessContext.Provider value={{
      user,
      loading,
      updateProfile,
      addCalories,
      updateMacros,
      addProgress,
    }}>
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  const context = useContext(FitnessContext);
  if (!context) throw new Error('useFitness must be used within FitnessProvider');
  return context;
};