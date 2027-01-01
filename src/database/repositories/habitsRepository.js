// src/database/repositories/habitsRepository.js
// Repositorio de Hábitos: lógica de negocio, normalización, cálculo de rachas,
// CRUD y motor de estadísticas. Importa la conexión singleton desde db.js.

import { db } from '../db';
import {
  DAY_NAMES,
  getLocalDate,
  addDays,
  getDayNumber,
  getMonday,
  getRecentCalendarDays,
} from '../../utils/dateUtils';

// --------------------------------------------------
// NORMALIZACIÓN DE HÁBITOS
// --------------------------------------------------

export function normalizeHabit(habit) {
  let days = [];

  try {
    days = typeof habit.frequency_days === 'string'
      ? JSON.parse(habit.frequency_days || '[]')
      : Array.isArray(habit.frequency_days)
        ? habit.frequency_days
        : [];
  } catch {
    days = [];
  }

  days = [...new Set(
    days.map(Number).filter(day => day >= 1 && day <= 7)
  )].sort((a, b) => a - b);

  const frequencyType = [
    'daily',
    'specific_days',
    'weekly',
  ].includes(habit.frequency_type)
    ? habit.frequency_type
    : 'daily';

  const weeklyTarget = Math.max(
    1,
    Math.min(7, Number(habit.weekly_target) || 3)
  );

  return {
    ...habit,
    frequency_type: frequencyType,
    frequency_days: days,
    weekly_target: weeklyTarget,
  };
}

export function getExpectedDates(habit, startDate, endDate) {
  const dates = [];
  const normalized = normalizeHabit(habit);

  for (
    let date = startDate;
    date <= endDate;
    date = addDays(date, 1)
  ) {
    if (normalized.frequency_type === 'daily') {
      dates.push(date);
    } else if (
      normalized.frequency_type === 'specific_days' &&
      normalized.frequency_days.includes(getDayNumber(date))
    ) {
      dates.push(date);
    }
  }

  return dates;
}

// --------------------------------------------------
// HELPERS PRIVADOS: evitar duplicación en getHabits / getHabitById
// --------------------------------------------------

/**
 * Enriquece un hábito crudo con completaciones, racha, estado semanal y
 * bandera `isScheduledToday`.
 * @param {object} habit  Fila cruda de la tabla `habits`.
 * @returns {object}
 */
function enrichHabit(habit) {
  const today = getLocalDate();
  const currentMonday = getMonday(today);
  const currentSunday = addDays(currentMonday, 6);
  const todayDayNumber = getDayNumber(today);

  const completions = db.getAllSync(
    `SELECT completion_date, COALESCE(completion_mode, 'full') AS completion_mode
     FROM habit_completions
     WHERE habit_id = ?
     ORDER BY completion_date DESC`,
    [habit.id]
  );

  const completionDates = completions.map(item => item.completion_date);
  const completionModes = {};
  completions.forEach(item => {
    completionModes[item.completion_date] = item.completion_mode || 'full';
  });

  const normalized = normalizeHabit(habit);
  const completedToday = completionDates.includes(today) ? 1 : 0;
  const todayCompletionMode = completedToday ? (completionModes[today] || 'full') : null;

  // Información opcional de meta vinculada
  let goalTitle = null;
  let goalLifeArea = null;
  if (habit.goal_id) {
    try {
      const goalRows = db.getAllSync(
        'SELECT title, life_area FROM goals WHERE id = ? LIMIT 1',
        [habit.goal_id]
      );
      if (goalRows && goalRows.length > 0) {
        goalTitle = goalRows[0].title;
        goalLifeArea = goalRows[0].life_area;
      }
    } catch {
      goalTitle = null;
    }
  }

  const weekCompletions = completionDates.filter(
    date => date >= currentMonday && date <= currentSunday
  );
  const weeklyCompletionsCount = weekCompletions.length;
  const weeklyTarget = normalized.weekly_target;
  const isWeeklyGoalMet = weeklyCompletionsCount >= weeklyTarget;

  let isScheduledToday = false;
  if (normalized.frequency_type === 'daily') {
    isScheduledToday = true;
  } else if (normalized.frequency_type === 'specific_days') {
    isScheduledToday =
      normalized.frequency_days.includes(todayDayNumber) || completedToday === 1;
  } else if (normalized.frequency_type === 'weekly') {
    isScheduledToday = completedToday === 1 || !isWeeklyGoalMet;
  }

  return {
    ...normalized,
    goal_id: habit.goal_id || null,
    goal_title: goalTitle,
    goal_life_area: goalLifeArea,
    minimum_version: habit.minimum_version || '',
    minimum_minutes: Number(habit.minimum_minutes) || 0,
    reminder_enabled: Number(habit.reminder_enabled) === 1 ? 1 : 0,
    completed: completedToday,
    today_completion_mode: todayCompletionMode,
    streak: calculateHabitStreak(habit, completionDates),
    weeklyCompletionsCount,
    weeklyTarget,
    isWeeklyGoalMet,
    isScheduledToday,
    completionDates,
    completionModes,
  };
}

/**
 * Construye los parámetros de frecuencia comunes a createHabit y updateHabit.
 * Lanza Error si se selecciona `specific_days` sin ningún día.
 * @param {object} habit  Payload del formulario.
 * @returns {{ frequencyType, frequencyDays, weeklyTarget, frequencyLabel }}
 */
function buildFrequencyParams(habit) {
  const frequencyType = habit.frequencyType || habit.frequency_type || 'daily';
  const rawDays = habit.frequencyDays || habit.frequency_days || [];
  const frequencyDays = frequencyType === 'specific_days'
    ? [...new Set(rawDays.map(Number).filter(d => d >= 1 && d <= 7))].sort((a, b) => a - b)
    : [];

  if (frequencyType === 'specific_days' && frequencyDays.length === 0) {
    throw new Error('Selecciona al menos un día de la semana.');
  }

  const weeklyTarget = Math.max(
    1,
    Math.min(7, Number(habit.weeklyTarget ?? habit.weekly_target) || 3)
  );

  const frequencyLabel =
    frequencyType === 'daily'
      ? 'Diario'
      : frequencyType === 'specific_days'
        ? `Días: ${frequencyDays.map(day => DAY_NAMES[day - 1]).join(', ')}`
        : `${weeklyTarget} veces por semana`;

  return { frequencyType, frequencyDays, weeklyTarget, frequencyLabel };
}

// --------------------------------------------------
// CÁLCULO DE RACHAS (MOTOR BLINDADO)
// --------------------------------------------------

function calculateDailyOrSpecificStreak(habit, completionDates) {
  const completed = new Set(completionDates);
  const today = getLocalDate();
  const normalized = normalizeHabit(habit);
  const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : '2000-01-01';

  let currentDate = today;

  if (!completed.has(today)) {
    currentDate = addDays(today, -1);
  }

  let streak = 0;

  while (currentDate >= createdDate) {
    const scheduled =
      normalized.frequency_type === 'daily' ||
      normalized.frequency_days.includes(getDayNumber(currentDate));

    if (scheduled) {
      if (completed.has(currentDate)) {
        streak++;
      } else {
        break;
      }
    }

    currentDate = addDays(currentDate, -1);
  }

  return streak;
}

function calculateWeeklyStreak(habit, completionDates) {
  const normalized = normalizeHabit(habit);
  const completed = new Set(completionDates);
  const today = getLocalDate();
  const currentMonday = getMonday(today);
  const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : '2000-01-01';

  let weekStart = currentMonday;
  let streak = 0;

  const currentWeekDates = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(currentMonday, i);
    if (date <= today && date >= createdDate) {
      currentWeekDates.push(date);
    }
  }

  const currentWeekCount = currentWeekDates.filter(
    date => completed.has(date)
  ).length;

  if (currentWeekCount < normalized.weekly_target) {
    weekStart = addDays(currentMonday, -7);
  }

  while (weekStart >= getMonday(createdDate)) {
    let count = 0;

    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);

      if (
        date >= createdDate &&
        date <= today &&
        completed.has(date)
      ) {
        count++;
      }
    }

    if (count >= normalized.weekly_target) {
      streak++;
      weekStart = addDays(weekStart, -7);
    } else {
      break;
    }
  }

  return streak;
}

export function calculateHabitStreak(habit, completionDates) {
  const normalized = normalizeHabit(habit);

  if (normalized.frequency_type === 'weekly') {
    return calculateWeeklyStreak(habit, completionDates);
  }

  return calculateDailyOrSpecificStreak(habit, completionDates);
}

// --------------------------------------------------
// CONSULTA DE HÁBITOS
// --------------------------------------------------

export function getHabits() {
  const habits = db.getAllSync('SELECT * FROM habits ORDER BY id DESC');
  return habits.map(habit => enrichHabit(habit));
}

export function getHabitById(id) {
  const habits = db.getAllSync('SELECT * FROM habits WHERE id = ?', [id]);
  if (!habits || habits.length === 0) return null;
  return enrichHabit(habits[0]);
}

export function getHabitsByGoalId(goalId) {
  if (!goalId) return [];
  const habits = db.getAllSync(
    'SELECT * FROM habits WHERE goal_id = ? ORDER BY id DESC',
    [goalId]
  );
  return habits.map(habit => enrichHabit(habit));
}

// --------------------------------------------------
// CREAR HÁBITO
// --------------------------------------------------

export function createHabit(habit) {
  const { frequencyType, frequencyDays, weeklyTarget, frequencyLabel } =
    buildFrequencyParams(habit);

  const goalId = habit.goalId ?? habit.goal_id ?? null;
  const minimumVersion = String(habit.minimumVersion ?? habit.minimum_version ?? '').trim();
  const minimumMinutes = Number(habit.minimumMinutes ?? habit.minimum_minutes) || 0;
  const reminderTime = habit.reminderTime || habit.reminder_time || null;
  const reminderEnabled = habit.reminderEnabled ?? habit.reminder_enabled ? 1 : 0;

  const statement = db.prepareSync(`
    INSERT INTO habits (
      title,
      description,
      category,
      frequency,
      frequency_type,
      frequency_days,
      weekly_target,
      target_minutes,
      reminder_time,
      reminder_enabled,
      goal_id,
      minimum_version,
      minimum_minutes,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);

  try {
    const result = statement.executeSync([
      habit.title.trim(),
      habit.description ? habit.description.trim() : '',
      habit.category,
      frequencyLabel,
      frequencyType,
      JSON.stringify(frequencyDays),
      weeklyTarget,
      Number(habit.targetMinutes ?? habit.target_minutes) || 0,
      reminderTime,
      reminderEnabled,
      goalId ? Number(goalId) : null,
      minimumVersion,
      minimumMinutes,
    ]);

    return result.lastInsertRowId;
  } finally {
    statement.finalizeSync();
  }
}

// --------------------------------------------------
// ACTUALIZAR HÁBITO
// --------------------------------------------------

export function updateHabit(id, habit) {
  const { frequencyType, frequencyDays, weeklyTarget, frequencyLabel } =
    buildFrequencyParams(habit);

  const goalId = habit.goalId ?? habit.goal_id ?? null;
  const minimumVersion = String(habit.minimumVersion ?? habit.minimum_version ?? '').trim();
  const minimumMinutes = Number(habit.minimumMinutes ?? habit.minimum_minutes) || 0;
  const reminderTime = habit.reminderTime || habit.reminder_time || null;
  const reminderEnabled = habit.reminderEnabled ?? habit.reminder_enabled ? 1 : 0;

  db.runSync(
    `UPDATE habits
     SET title = ?,
         description = ?,
         category = ?,
         frequency = ?,
         frequency_type = ?,
         frequency_days = ?,
         weekly_target = ?,
         target_minutes = ?,
         reminder_time = ?,
         reminder_enabled = ?,
         goal_id = ?,
         minimum_version = ?,
         minimum_minutes = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      habit.title.trim(),
      habit.description ? habit.description.trim() : '',
      habit.category,
      frequencyLabel,
      frequencyType,
      JSON.stringify(frequencyDays),
      weeklyTarget,
      Number(habit.targetMinutes ?? habit.target_minutes) || 0,
      reminderTime,
      reminderEnabled,
      goalId ? Number(goalId) : null,
      minimumVersion,
      minimumMinutes,
      id,
    ]
  );
}

// --------------------------------------------------
// ELIMINAR HÁBITO (con cascada manual de completaciones)
// --------------------------------------------------

export function deleteHabit(id) {
  db.runSync('DELETE FROM habit_completions WHERE habit_id = ?', [id]);
  db.runSync('DELETE FROM habits WHERE id = ?', [id]);
}

// --------------------------------------------------
// ALTERNAR CUMPLIMIENTO (soporta modo 'full' | 'minimum')
// --------------------------------------------------

export function toggleHabitCompletion(id, completed, mode = 'full') {
  const today = getLocalDate();
  const safeMode = mode === 'minimum' ? 'minimum' : 'full';

  if (completed === 1 || completed === true) {
    const existing = db.getAllSync(
      `SELECT id FROM habit_completions WHERE habit_id = ? AND completion_date = ?`,
      [id, today]
    );
    if (existing && existing.length > 0) {
      db.runSync(
        `UPDATE habit_completions SET completion_mode = ? WHERE habit_id = ? AND completion_date = ?`,
        [safeMode, id, today]
      );
    } else {
      db.runSync(
        `INSERT INTO habit_completions (habit_id, completion_date, completion_mode)
         VALUES (?, ?, ?)`,
        [id, today, safeMode]
      );
    }
  } else {
    db.runSync(
      `DELETE FROM habit_completions
       WHERE habit_id = ? AND completion_date = ?`,
      [id, today]
    );
  }
}

// --------------------------------------------------
// HISTORIAL Y ESTADÍSTICAS INDIVIDUALES DE UN HÁBITO
// --------------------------------------------------

export function getHabitHistory(id) {
  return db.getAllSync(
    `SELECT completion_date, COALESCE(completion_mode, 'full') AS completion_mode
     FROM habit_completions
     WHERE habit_id = ?
     ORDER BY completion_date DESC`,
    [id]
  );
}

function calculateBestStreak(habit, completionDates) {
  if (!completionDates || completionDates.length === 0) return 0;
  const normalized = normalizeHabit(habit);
  const completedSet = new Set(completionDates);
  const sortedAsc = [...new Set(completionDates)].sort();
  const firstDate = sortedAsc[0];
  const today = getLocalDate();

  if (normalized.frequency_type === 'weekly') {
    let best = 0;
    let current = 0;
    let weekStart = getMonday(firstDate);
    const lastWeek = getMonday(today);
    while (weekStart <= lastWeek) {
      let count = 0;
      for (let i = 0; i < 7; i++) {
        if (completedSet.has(addDays(weekStart, i))) count++;
      }
      if (count >= normalized.weekly_target) {
        current++;
        if (current > best) best = current;
      } else {
        current = 0;
      }
      weekStart = addDays(weekStart, 7);
    }
    return best;
  }

  let best = 0;
  let current = 0;
  for (let d = firstDate; d <= today; d = addDays(d, 1)) {
    const scheduled =
      normalized.frequency_type === 'daily' ||
      normalized.frequency_days.includes(getDayNumber(d));
    if (!scheduled) continue;
    if (completedSet.has(d)) {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}

export function getHabitDetailedStats(id) {
  const habit = getHabitById(id);
  if (!habit) return null;

  const history = getHabitHistory(id);
  const modeByDate = new Map();
  let fullCount = 0;
  let minimumCount = 0;

  history.forEach(entry => {
    const m = entry.completion_mode === 'minimum' ? 'minimum' : 'full';
    modeByDate.set(entry.completion_date, m);
    if (m === 'minimum') minimumCount++;
    else fullCount++;
  });

  const today = getLocalDate();
  const start30 = addDays(today, -29);
  const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : start30;
  const effectiveStart = createdDate > start30 ? createdDate : start30;

  let expected30 = 0;
  let completed30 = 0;

  if (habit.frequency_type === 'weekly') {
    const daysElapsed = Math.max(1, Math.round((new Date(today + 'T12:00:00') - new Date(effectiveStart + 'T12:00:00')) / 86400000) + 1);
    const weeksApprox = Math.max(1, daysElapsed / 7);
    expected30 = Math.max(1, Math.round(weeksApprox * habit.weekly_target));
    completed30 = history.filter(e => e.completion_date >= effectiveStart && e.completion_date <= today).length;
  } else {
    const expectedDates = getExpectedDates(habit, effectiveStart, today);
    expected30 = expectedDates.length;
    completed30 = expectedDates.filter(d => modeByDate.has(d)).length;
  }

  const rate30 = expected30 > 0
    ? Math.min(100, Math.round((completed30 / expected30) * 100))
    : (history.length > 0 ? 100 : 0);

  const calendarDays = getRecentCalendarDays(35).map(day => ({
    ...day,
    status: modeByDate.has(day.date)
      ? modeByDate.get(day.date)
      : day.isFuture
        ? 'future'
        : day.date < createdDate
          ? 'before'
          : (habit.frequency_type === 'daily' ||
             (habit.frequency_type === 'specific_days' &&
              habit.frequency_days.includes(day.dayOfWeek)))
            ? 'missed'
            : 'rest',
  }));

  return {
    habit,
    totalCompletions: history.length,
    fullCompletions: fullCount,
    minimumCompletions: minimumCount,
    currentStreak: habit.streak,
    bestStreak: calculateBestStreak(habit, habit.completionDates),
    rate30,
    completed30,
    expected30,
    calendarDays,
    recentHistory: history.slice(0, 20),
  };
}

export function getHabitMonthlyHistory(id) {
  const today = getLocalDate();
  const startDate = addDays(today, -27);

  return db.getAllSync(
    `SELECT completion_date
     FROM habit_completions
     WHERE habit_id = ?
       AND completion_date BETWEEN ? AND ?
     ORDER BY completion_date ASC`,
    [id, startDate, today]
  );
}

// --------------------------------------------------
// MOTOR DE ESTADÍSTICAS GENERALES (BLINDADO)
// --------------------------------------------------

export function getHabitStatistics() {
  const today = getLocalDate();
  const startDate = addDays(today, -27);

  const habits = db.getAllSync('SELECT * FROM habits').map(normalizeHabit);

  const completions = db.getAllSync(
    `SELECT habit_id, completion_date
     FROM habit_completions
     WHERE completion_date BETWEEN ? AND ?
     ORDER BY completion_date ASC`,
    [startDate, today]
  );

  // 1. Agrupar cumplimientos por hábito en memoria
  const completionsByHabit = new Map();

  habits.forEach(habit => {
    completionsByHabit.set(habit.id, new Set());
  });

  completions.forEach(item => {
    if (completionsByHabit.has(item.habit_id)) {
      completionsByHabit
        .get(item.habit_id)
        .add(item.completion_date);
    }
  });

  // 2. Actividad diaria de los últimos 28 días (Heatmap)
  const dailyActivity = [];

  for (let i = 0; i < 28; i++) {
    const date = addDays(startDate, i);

    const count = completions.filter(
      item => item.completion_date === date
    ).length;

    dailyActivity.push({ date, count });
  }

  // 3. Consistencia: semanas completas (Lunes a Domingo)
  const currentMonday = getMonday(today);
  const lastCompletedSunday = addDays(currentMonday, -1);

  let firstCompleteMonday = getMonday(startDate);
  if (firstCompleteMonday < startDate) {
    firstCompleteMonday = addDays(firstCompleteMonday, 7);
  }

  const lastCompleteMonday = addDays(lastCompletedSunday, -6);

  let completedOpportunities = 0;
  let possibleOpportunities = 0;
  let weeksEvaluated = 0;
  let habitWeeksEvaluated = 0;

  const completeWeeks = [];

  for (
    let monday = firstCompleteMonday;
    monday <= lastCompleteMonday;
    monday = addDays(monday, 7)
  ) {
    const sunday = addDays(monday, 6);
    completeWeeks.push({ startDate: monday, endDate: sunday });
    weeksEvaluated++;
  }

  habits.forEach(habit => {
    const createdDate = habit.created_at
      ? habit.created_at.slice(0, 10)
      : startDate;

    const completedDates =
      completionsByHabit.get(habit.id) || new Set();

    completeWeeks.forEach(week => {
      if (createdDate > week.startDate) return;

      habitWeeksEvaluated++;

      if (habit.frequency_type === 'weekly') {
        const completedThisWeek = [...completedDates].filter(
          date => date >= week.startDate && date <= week.endDate
        ).length;

        const target = habit.weekly_target;
        possibleOpportunities += target;
        completedOpportunities += Math.min(completedThisWeek, target);
      } else {
        const expectedDates = getExpectedDates(
          habit,
          week.startDate,
          week.endDate
        );

        possibleOpportunities += expectedDates.length;

        expectedDates.forEach(date => {
          if (completedDates.has(date)) {
            completedOpportunities++;
          }
        });
      }
    });
  });

  const consistency = possibleOpportunities > 0
    ? Math.round((completedOpportunities / possibleOpportunities) * 100)
    : 0;

  const hasConsistencyData = possibleOpportunities > 0;

  // 4. Progreso de la semana actual
  let currentWeekCompleted = 0;
  let currentWeekPossible = 0;

  const currentWeekHabits = habits.map(habit => {
    const createdDate = habit.created_at
      ? habit.created_at.slice(0, 10)
      : today;

    const completedDates =
      completionsByHabit.get(habit.id) || new Set();

    const effectiveStart =
      createdDate > currentMonday
        ? createdDate
        : currentMonday;

    let completedCount = 0;
    let targetCount = 0;

    if (effectiveStart > today) {
      return {
        habitId: habit.id,
        title: habit.title,
        frequencyType: habit.frequency_type,
        completedCount: 0,
        targetCount: 0,
        progress: 0,
      };
    }

    if (habit.frequency_type === 'weekly') {
      targetCount = habit.weekly_target;

      completedCount = [...completedDates].filter(
        date => date >= currentMonday && date <= today
      ).length;

      currentWeekPossible += targetCount;
      currentWeekCompleted += Math.min(completedCount, targetCount);
    } else {
      const expectedDates = getExpectedDates(
        habit,
        effectiveStart,
        today
      );

      targetCount = expectedDates.length;

      completedCount = expectedDates.filter(
        date => completedDates.has(date)
      ).length;

      currentWeekPossible += targetCount;
      currentWeekCompleted += completedCount;
    }

    const progress = targetCount > 0
      ? Math.min(100, Math.round((completedCount / targetCount) * 100))
      : 0;

    return {
      habitId: habit.id,
      title: habit.title,
      frequencyType: habit.frequency_type,
      completedCount,
      targetCount,
      progress,
    };
  });

  const currentWeekProgress = currentWeekPossible > 0
    ? Math.min(100, Math.round((currentWeekCompleted / currentWeekPossible) * 100))
    : 0;

  // 5. Resumen de los 7 días de la semana actual
  const weekDays = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(currentMonday, i);

    const count = completions.filter(
      item => item.completion_date === date
    ).length;

    weekDays.push({
      label: DAY_NAMES[i],
      date,
      dayNumber: Number(date.slice(8, 10)),
      completed: count > 0,
      count,
      isToday: date === today,
    });
  }

  // 6. Distribución por categorías / pilares
  const categoryCounts = {};

  completions.forEach(item => {
    const habit = habits.find(h => h.id === item.habit_id);
    if (!habit) return;

    const category = habit.category || 'Sin categoría';
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });

  const totalCategoryCompletions = Object.values(categoryCounts).reduce(
    (total, count) => total + count,
    0
  );

  const categoryDistribution = Object.entries(categoryCounts).map(
    ([category, count]) => ({
      category,
      count,
      percentage: totalCategoryCompletions > 0
        ? Math.round((count / totalCategoryCompletions) * 100)
        : 0,
    })
  );

  return {
    consistency,
    hasConsistencyData,
    completedHabitDays: completions.length,
    possibleHabitDays: possibleOpportunities,
    completedOpportunities,
    possibleOpportunities,
    weeksEvaluated,
    habitWeeksEvaluated,
    dailyActivity,
    weekDays,
    categoryDistribution,
    currentWeek: {
      startDate: currentMonday,
      endDate: addDays(currentMonday, 6),
      completedOpportunities: currentWeekCompleted,
      possibleOpportunities: currentWeekPossible,
      progress: currentWeekProgress,
      habits: currentWeekHabits,
    },
  };
}

