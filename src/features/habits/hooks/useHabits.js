// src/features/habits/hooks/useHabits.js
// Hook que gestiona la carga de hábitos, estadísticas, metas disponibles
// para vinculación y las acciones de completación (completa / versión mínima)
// y eliminación.

import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  getHabits,
  getHabitStatistics,
  toggleHabitCompletion,
  deleteHabit,
} from '../../../database/repositories/habitsRepository';
import { getActiveGoalsSummary } from '../../../database/repositories/goalsRepository';

const EMPTY_STATISTICS = {
  consistency: null,
  hasConsistencyData: false,
  completedHabitDays: 0,
  possibleHabitDays: 0,
  dailyActivity: [],
  weekDays: [],
  categoryDistribution: [],
  currentWeek: null,
};

export function useHabits() {
  const [habits, setHabits] = useState([]);
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS);
  const [availableGoals, setAvailableGoals] = useState([]);

  const loadHabits = useCallback(() => {
    try {
      const data = getHabits();
      const stats = getHabitStatistics();
      const goals = getActiveGoalsSummary();
      setHabits(data);
      setStatistics(stats);
      setAvailableGoals(goals);
    } catch (error) {
      console.error('Error al cargar hábitos desde SQLite:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [loadHabits])
  );

  const handleToggle = useCallback((id, currentStatus, mode = 'full') => {
    const newStatus = currentStatus === 1 ? 0 : 1;
    toggleHabitCompletion(id, newStatus, mode);
    loadHabits();
  }, [loadHabits]);

  const handleCompleteWithMode = useCallback((id, mode = 'full') => {
    toggleHabitCompletion(id, 1, mode);
    loadHabits();
  }, [loadHabits]);

  const handleDeleteWithConfirmation = useCallback((habit, onAfterDelete) => {
    Alert.alert(
      'Eliminar Hábito',
      `¿Estás seguro de que deseas eliminar "${habit.title}"?\n\nEsta acción borrará permanentemente el hábito y todo su historial de cumplimiento.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            try {
              deleteHabit(habit.id);
              loadHabits();
              onAfterDelete?.();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el hábito: ' + error.message);
            }
          },
        },
      ],
      { cancelable: true }
    );
  }, [loadHabits]);

  return {
    habits,
    statistics,
    availableGoals,
    loadHabits,
    handleToggle,
    handleCompleteWithMode,
    handleDeleteWithConfirmation,
  };
}
