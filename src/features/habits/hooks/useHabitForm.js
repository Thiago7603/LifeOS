// src/features/habits/hooks/useHabitForm.js
// Hook que gestiona el estado del formulario de creación/edición de hábitos
// incluyendo vínculo opcional a meta, versión mínima y recordatorios.

import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import {
  createHabit,
  updateHabit,
} from '../../../database/repositories/habitsRepository';

const DEFAULT_FORM = {
  title: '',
  description: '',
  category: 'Desarrollo',
  frequencyType: 'daily',
  selectedDays: [1, 3, 5],
  weeklyTarget: 3,
  targetMinutes: 25,
  minimumVersion: '',
  minimumMinutes: 5,
  goalId: null,
  reminderEnabled: false,
  reminderTime: '08:00',
};

export function useHabitForm({ onSaved }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const [title, setTitle] = useState(DEFAULT_FORM.title);
  const [description, setDescription] = useState(DEFAULT_FORM.description);
  const [category, setCategory] = useState(DEFAULT_FORM.category);
  const [frequencyType, setFrequencyType] = useState(DEFAULT_FORM.frequencyType);
  const [selectedDays, setSelectedDays] = useState(DEFAULT_FORM.selectedDays);
  const [weeklyTarget, setWeeklyTarget] = useState(DEFAULT_FORM.weeklyTarget);
  const [targetMinutes, setTargetMinutes] = useState(DEFAULT_FORM.targetMinutes);
  const [minimumVersion, setMinimumVersion] = useState(DEFAULT_FORM.minimumVersion);
  const [minimumMinutes, setMinimumMinutes] = useState(DEFAULT_FORM.minimumMinutes);
  const [goalId, setGoalId] = useState(DEFAULT_FORM.goalId);
  const [reminderEnabled, setReminderEnabled] = useState(DEFAULT_FORM.reminderEnabled);
  const [reminderTime, setReminderTime] = useState(DEFAULT_FORM.reminderTime);

  const resetForm = useCallback(() => {
    setTitle(DEFAULT_FORM.title);
    setDescription(DEFAULT_FORM.description);
    setCategory(DEFAULT_FORM.category);
    setFrequencyType(DEFAULT_FORM.frequencyType);
    setSelectedDays(DEFAULT_FORM.selectedDays);
    setWeeklyTarget(DEFAULT_FORM.weeklyTarget);
    setTargetMinutes(DEFAULT_FORM.targetMinutes);
    setMinimumVersion(DEFAULT_FORM.minimumVersion);
    setMinimumMinutes(DEFAULT_FORM.minimumMinutes);
    setGoalId(DEFAULT_FORM.goalId);
    setReminderEnabled(DEFAULT_FORM.reminderEnabled);
    setReminderTime(DEFAULT_FORM.reminderTime);
  }, []);

  const handleOpenCreateModal = useCallback((initialGoalId = null) => {
    setEditingHabit(null);
    resetForm();
    if (initialGoalId) {
      setGoalId(initialGoalId);
    }
    setModalVisible(true);
  }, [resetForm]);

  const handleOpenEditModal = useCallback((habit) => {
    setEditingHabit(habit);
    setTitle(habit.title || '');
    setDescription(habit.description || '');
    setCategory(habit.category || DEFAULT_FORM.category);
    setFrequencyType(habit.frequency_type || DEFAULT_FORM.frequencyType);
    setSelectedDays(
      Array.isArray(habit.frequency_days) && habit.frequency_days.length > 0
        ? habit.frequency_days
        : DEFAULT_FORM.selectedDays
    );
    setWeeklyTarget(habit.weekly_target || DEFAULT_FORM.weeklyTarget);
    setTargetMinutes(habit.target_minutes || DEFAULT_FORM.targetMinutes);
    setMinimumVersion(habit.minimum_version || '');
    setMinimumMinutes(habit.minimum_minutes || DEFAULT_FORM.minimumMinutes);
    setGoalId(habit.goal_id || null);
    setReminderEnabled(Number(habit.reminder_enabled) === 1);
    setReminderTime(habit.reminder_time || DEFAULT_FORM.reminderTime);
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setEditingHabit(null);
  }, []);

  const toggleSelectedDay = useCallback((day) => {
    setSelectedDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day].sort((a, b) => a - b)
    );
  }, []);

  const handleSaveHabit = useCallback(() => {
    if (!title.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa un nombre para el hábito.');
      return;
    }

    if (frequencyType === 'specific_days' && selectedDays.length === 0) {
      Alert.alert(
        'Días requeridos',
        'Selecciona al menos un día de la semana para programar este hábito.'
      );
      return;
    }

    try {
      const habitPayload = {
        title: title.trim(),
        description: description.trim(),
        category,
        frequencyType,
        frequencyDays: selectedDays,
        weeklyTarget: Number(weeklyTarget) || DEFAULT_FORM.weeklyTarget,
        targetMinutes: Number(targetMinutes) || DEFAULT_FORM.targetMinutes,
        minimumVersion: minimumVersion.trim(),
        minimumMinutes: Number(minimumMinutes) || 0,
        goalId: goalId || null,
        reminderEnabled,
        reminderTime: reminderEnabled ? (reminderTime || '08:00') : null,
      };

      if (editingHabit) {
        updateHabit(editingHabit.id, habitPayload);
      } else {
        createHabit(habitPayload);
      }

      handleCloseModal();
      onSaved?.();
    } catch (error) {
      Alert.alert('Error', error.message || 'No se pudo guardar el hábito.');
    }
  }, [
    title,
    description,
    category,
    frequencyType,
    selectedDays,
    weeklyTarget,
    targetMinutes,
    minimumVersion,
    minimumMinutes,
    goalId,
    reminderEnabled,
    reminderTime,
    editingHabit,
    handleCloseModal,
    onSaved,
  ]);

  return {
    modalVisible,
    editingHabit,
    formState: {
      title,
      description,
      category,
      frequencyType,
      selectedDays,
      weeklyTarget,
      targetMinutes,
      minimumVersion,
      minimumMinutes,
      goalId,
      reminderEnabled,
      reminderTime,
      setTitle,
      setDescription,
      setCategory,
      setFrequencyType,
      setWeeklyTarget,
      setTargetMinutes,
      setMinimumVersion,
      setMinimumMinutes,
      setGoalId,
      setReminderEnabled,
      setReminderTime,
    },
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    toggleSelectedDay,
    handleSaveHabit,
  };
}
