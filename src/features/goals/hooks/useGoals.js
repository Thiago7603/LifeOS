// src/features/goals/hooks/useGoals.js

import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  getGoals,
  getGoalsStatistics,
  getUpcomingMilestones,
  createGoal,
  updateGoal,
  deleteGoal,
  logGoalProgress,
  updateGoalNotes,
  createMilestone,
  updateMilestone,
  toggleMilestone,
  deleteMilestone,
} from '../../../database/repositories/goalsRepository';

const EMPTY_STATS = {
  total: 0,
  active: 0,
  paused: 0,
  completed: 0,
  averageProgress: 0,
  byTimeframe: { short: 0, medium: 0, long: 0 },
  overdueCount: 0,
  upcomingCount: 0,
  totalMilestones: 0,
  completedMilestones: 0,
};

export function useGoals() {
  const [goals, setGoals] = useState([]);
  const [statistics, setStatistics] = useState(EMPTY_STATS);
  const [upcomingMilestones, setUpcomingMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadGoals = useCallback(() => {
    try {
      setError(null);
      const data = getGoals();
      const stats = getGoalsStatistics();
      const milestones = getUpcomingMilestones(6);
      setGoals(data);
      setStatistics(stats);
      setUpcomingMilestones(milestones);
    } catch (err) {
      console.error('Error al cargar metas:', err);
      setError(err?.message || 'No se pudieron cargar las metas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [loadGoals])
  );

  const addGoal = useCallback(
    (payload) => {
      const created = createGoal(payload);
      loadGoals();
      return created;
    },
    [loadGoals]
  );

  const editGoal = useCallback(
    (id, payload) => {
      const updated = updateGoal(id, payload);
      loadGoals();
      return updated;
    },
    [loadGoals]
  );

  const removeGoal = useCallback(
    (id) => {
      deleteGoal(id);
      loadGoals();
    },
    [loadGoals]
  );

  const recordProgress = useCallback(
    (goalId, progressValue, note) => {
      const updated = logGoalProgress(goalId, progressValue, note);
      loadGoals();
      return updated;
    },
    [loadGoals]
  );

  const saveNotes = useCallback(
    (goalId, notes) => {
      const updated = updateGoalNotes(goalId, notes);
      loadGoals();
      return updated;
    },
    [loadGoals]
  );

  const addMilestone = useCallback(
    (goalId, payload) => {
      const result = createMilestone(goalId, payload);
      loadGoals();
      return result;
    },
    [loadGoals]
  );

  const editMilestone = useCallback(
    (milestoneId, payload) => {
      const result = updateMilestone(milestoneId, payload);
      loadGoals();
      return result;
    },
    [loadGoals]
  );

  const toggleGoalMilestone = useCallback(
    (milestoneId) => {
      const result = toggleMilestone(milestoneId);
      loadGoals();
      return result;
    },
    [loadGoals]
  );

  const removeMilestone = useCallback(
    (milestoneId) => {
      deleteMilestone(milestoneId);
      loadGoals();
    },
    [loadGoals]
  );

  return {
    goals,
    statistics,
    upcomingMilestones,
    loading,
    error,
    refresh: loadGoals,
    addGoal,
    editGoal,
    removeGoal,
    recordProgress,
    saveNotes,
    addMilestone,
    editMilestone,
    toggleGoalMilestone,
    removeMilestone,
  };
}

