// src/features/profile/hooks/useProfile.js

import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  getUserProfile,
  updateUserProfile,
  getPersonalGrowthStats,
} from '../../../database/repositories/profileRepository';
import {
  clearAllMemories,
  deleteAllConversations,
} from '../../../database/repositories/aiRepository';

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    activeGoals: 0,
    completedGoals: 0,
    completedMilestones: 0,
    totalHabits: 0,
    completionsLast30: 0,
    reflectionsCount: 0,
    memoriesCount: 0,
    conversationsCount: 0,
  });

  const loadProfile = useCallback(() => {
    try {
      setProfile(getUserProfile());
      setStats(getPersonalGrowthStats());
    } catch (err) {
      console.error('Error cargando perfil:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const saveProfile = useCallback((updates) => {
    const updated = updateUserProfile(updates);
    setProfile(updated);
    setStats(getPersonalGrowthStats());
    return updated;
  }, []);

  const wipeMemories = useCallback(() => {
    clearAllMemories();
    setStats(getPersonalGrowthStats());
  }, []);

  const wipeConversations = useCallback(() => {
    deleteAllConversations();
    setStats(getPersonalGrowthStats());
  }, []);

  return {
    profile,
    stats,
    refresh: loadProfile,
    saveProfile,
    wipeMemories,
    wipeConversations,
  };
}

