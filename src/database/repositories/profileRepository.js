// src/database/repositories/profileRepository.js
// Repositorio del Perfil de Usuario, Preferencias de IA, Notificaciones y
// Resumen de Estadísticas Personales.

import { db } from '../db';
import { getLocalDate, addDays } from '../../utils/dateUtils';

const DEFAULT_PROFILE = {
  id: 1,
  display_name: 'Usuario LifeOS',
  daily_focus_note: '',
  notifications_enabled: 1,
  daily_reminder_time: '08:00',
  weekly_review_enabled: 1,
  ai_personality: 'balanced',
  ai_motivation_style: 'both',
  ai_memory_enabled: 1,
  ai_faith_reflections: 1,
  ai_directness_level: 'balanced',
};

export function getUserProfile() {
  const rows = db.getAllSync('SELECT * FROM user_profile WHERE id = 1');
  if (!rows || rows.length === 0) {
    db.runSync(
      `INSERT OR IGNORE INTO user_profile (id, display_name) VALUES (1, 'Usuario LifeOS')`
    );
    return { ...DEFAULT_PROFILE };
  }
  return { ...DEFAULT_PROFILE, ...rows[0] };
}

export function updateUserProfile(updates) {
  const current = getUserProfile();
  const next = {
    display_name: String(updates.display_name ?? current.display_name).trim() || 'Usuario LifeOS',
    daily_focus_note: String(updates.daily_focus_note ?? current.daily_focus_note ?? '').trim(),
    notifications_enabled:
      updates.notifications_enabled !== undefined
        ? (updates.notifications_enabled ? 1 : 0)
        : current.notifications_enabled,
    daily_reminder_time: updates.daily_reminder_time ?? current.daily_reminder_time ?? '08:00',
    weekly_review_enabled:
      updates.weekly_review_enabled !== undefined
        ? (updates.weekly_review_enabled ? 1 : 0)
        : current.weekly_review_enabled,
    ai_personality: 'balanced',
    ai_motivation_style: ['both', 'personal_growth', 'faith'].includes(updates.ai_motivation_style)
      ? updates.ai_motivation_style
      : current.ai_motivation_style,
    ai_memory_enabled:
      updates.ai_memory_enabled !== undefined
        ? (updates.ai_memory_enabled ? 1 : 0)
        : current.ai_memory_enabled,
    ai_faith_reflections:
      updates.ai_faith_reflections !== undefined
        ? (updates.ai_faith_reflections ? 1 : 0)
        : current.ai_faith_reflections,
    ai_directness_level: ['gentle', 'balanced', 'direct'].includes(updates.ai_directness_level)
      ? updates.ai_directness_level
      : current.ai_directness_level,
  };

  db.runSync(
    `UPDATE user_profile
     SET display_name = ?,
         daily_focus_note = ?,
         notifications_enabled = ?,
         daily_reminder_time = ?,
         weekly_review_enabled = ?,
         ai_personality = ?,
         ai_motivation_style = ?,
         ai_memory_enabled = ?,
         ai_faith_reflections = ?,
         ai_directness_level = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`,
    [
      next.display_name,
      next.daily_focus_note,
      next.notifications_enabled,
      next.daily_reminder_time,
      next.weekly_review_enabled,
      next.ai_personality,
      next.ai_motivation_style,
      next.ai_memory_enabled,
      next.ai_faith_reflections,
      next.ai_directness_level,
    ]
  );

  return getUserProfile();
}

export function getPersonalGrowthStats() {
  const today = getLocalDate();
  const last30Start = addDays(today, -29);

  const activeGoals = db.getAllSync(
    "SELECT COUNT(*) AS count FROM goals WHERE status = 'active'"
  )?.[0]?.count || 0;

  const completedGoals = db.getAllSync(
    "SELECT COUNT(*) AS count FROM goals WHERE status = 'completed'"
  )?.[0]?.count || 0;

  const completedMilestones = db.getAllSync(
    'SELECT COUNT(*) AS count FROM goal_milestones WHERE completed = 1'
  )?.[0]?.count || 0;

  const totalHabits = db.getAllSync(
    'SELECT COUNT(*) AS count FROM habits'
  )?.[0]?.count || 0;

  const completionsLast30 = db.getAllSync(
    `SELECT COUNT(*) AS count
     FROM habit_completions
     WHERE completion_date BETWEEN ? AND ?`,
    [last30Start, today]
  )?.[0]?.count || 0;

  const reflectionsCount = db.getAllSync(
    "SELECT COUNT(*) AS count FROM daily_reflections WHERE response IS NOT NULL AND TRIM(response) != ''"
  )?.[0]?.count || 0;

  const memoriesCount = db.getAllSync(
    'SELECT COUNT(*) AS count FROM ai_memories'
  )?.[0]?.count || 0;

  const conversationsCount = db.getAllSync(
    'SELECT COUNT(*) AS count FROM ai_conversations'
  )?.[0]?.count || 0;

  return {
    activeGoals,
    completedGoals,
    completedMilestones,
    totalHabits,
    completionsLast30,
    reflectionsCount,
    memoriesCount,
    conversationsCount,
  };
}

