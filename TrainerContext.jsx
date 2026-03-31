import React, {
  createContext, useContext, useState,
  useEffect, useCallback
} from 'react';
import { useAuth } from './AuthContext';
import { trainerAPI } from '../services/api';
import api from '../services/api';

const TrainerContext = createContext();

export const TrainerProvider = ({ children }) => {
  const { user: authUser, isAuthenticated } = useAuth();

  const [clients,   setClients]   = useState([]);
  const [workouts,  setWorkouts]  = useState([]);
  const [dietPlans, setDietPlans] = useState([]);
  const [loading,   setLoading]   = useState(false);

  // ✅ Fetch all trainer data from backend when trainer logs in
  useEffect(() => {
    const fetchTrainerData = async () => {
      if (!isAuthenticated || authUser?.role !== 'trainer') return;

      setLoading(true);
      try {
        // Fetch clients, workouts, and diet plans in parallel
        const [clientsRes, workoutsRes, dietPlansRes] = await Promise.all([
          api.get('/users/my-clients'),
          trainerAPI.getWorkouts(),
          trainerAPI.getDietPlans(),
        ]);
        setClients(clientsRes.data);
        setWorkouts(workoutsRes.data);
        setDietPlans(dietPlansRes.data);
      } catch (err) {
        console.error('Failed to fetch trainer data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrainerData();
  }, [isAuthenticated, authUser?.role]);

  // ✅ Create workout — persist to backend then update local state
  const addWorkout = useCallback(async (workoutData) => {
    try {
      const res = await trainerAPI.createWorkout({
        name:        workoutData.name,
        description: workoutData.description || '',
        day:         workoutData.day || null,
        exercises:   workoutData.exercises || [],
        duration:    workoutData.duration || '45-60 min',
        intensity:   workoutData.intensity || 'Medium',
      });
      setWorkouts(prev => [...prev, res.data]);
      return res.data;
    } catch (err) {
      console.error('Failed to create workout:', err);
      throw err;
    }
  }, []);

  // ✅ Create diet plan — persist to backend then update local state
  const addDietPlan = useCallback(async (planData) => {
    try {
      const res = await trainerAPI.createDietPlan({
        name:           planData.name,
        description:    planData.description || '',
        daily_calories: planData.dailyCalories || planData.calories || 2000,
        daily_protein:  planData.dailyProtein  || 120,
        duration:       planData.duration      || 'Flexible',
        meals:          planData.meals         || [],
      });
      setDietPlans(prev => [...prev, res.data]);
      return res.data;
    } catch (err) {
      console.error('Failed to create diet plan:', err);
      throw err;
    }
  }, []);

  // ✅ Assign workout to client — calls backend endpoint
  const assignWorkoutToClient = useCallback(async (clientId, workoutId) => {
    try {
      const res = await trainerAPI.assignWorkoutToClient(clientId, workoutId);
      // Update client in local state
      setClients(prev =>
        prev.map(c => c.id === clientId
          ? { ...c, assignedWorkout: res.data.assignedWorkout }
          : c
        )
      );
      return res.data;
    } catch (err) {
      console.error('Failed to assign workout:', err);
      throw err;
    }
  }, []);

  // ✅ Assign diet plan to client — calls backend endpoint
  const assignDietToClient = useCallback(async (clientId, planId) => {
    try {
      const res = await trainerAPI.assignDietToClient(clientId, planId);
      // Update client in local state
      setClients(prev =>
        prev.map(c => c.id === clientId
          ? { ...c, assignedDiet: res.data.assignedDiet }
          : c
        )
      );
      return res.data;
    } catch (err) {
      console.error('Failed to assign diet plan:', err);
      throw err;
    }
  }, []);

  // ✅ Delete workout — persist to backend
  const removeWorkout = useCallback(async (workoutId) => {
    try {
      await api.delete(`/workouts/${workoutId}`);
      setWorkouts(prev => prev.filter(w => w.id !== workoutId));
    } catch (err) {
      console.error('Failed to delete workout:', err);
      throw err;
    }
  }, []);

  // ✅ Delete diet plan — persist to backend
  const removeDietPlan = useCallback(async (planId) => {
    try {
      await api.delete(`/diet-plans/${planId}`);
      setDietPlans(prev => prev.filter(p => p.id !== planId));
    } catch (err) {
      console.error('Failed to delete diet plan:', err);
      throw err;
    }
  }, []);

  return (
    <TrainerContext.Provider value={{
      clients,
      workouts,
      dietPlans,
      loading,
      addWorkout,
      addDietPlan,
      assignWorkoutToClient,
      assignDietToClient,
      removeWorkout,
      removeDietPlan,
    }}>
      {children}
    </TrainerContext.Provider>
  );
};

export const useTrainer = () => {
  const context = useContext(TrainerContext);
  if (!context) throw new Error('useTrainer must be used within TrainerProvider');
  return context;
};
