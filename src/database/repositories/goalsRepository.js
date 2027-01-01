// src/database/repositories/goalsRepository.js
// Repositorio de Metas Personales: CRUD de metas, hitos, registros de avance,
// estadísticas y consultas de seguimiento.

import { db } from '../db';
import { getLocalDate, getDaysUntil, isValidDateString } from '../../utils/dateUtils';

const VALID_TIMEFRAMES = ['short', 'medium', 'long'];
const VALID_STATUSES = ['active', 'paused', 'completed', 'archived'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const VALID_LIFE_AREAS = [
  'professional',
  'education',
  'health',
  'faith',
  'personal_growth',
  'social',
  'finance',
  'experiences',
];
const VALID_PROGRESS_MODES = ['manual', 'milestones'];

function clampProgress(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function validateGoalPayload(payload) {
  const title = String(payload?.title || '').trim();
  if (!title) {
    throw new Error('El nombre de la meta es obligatorio.');
  }

  const timeframe = VALID_TIMEFRAMES.includes(payload.timeframe)
    ? payload.timeframe
    : 'medium';

  const status = VALID_STATUSES.includes(payload.status)
    ? payload.status
    : 'active';

  const priority = VALID_PRIORITIES.includes(payload.priority)
    ? payload.priority
    : 'medium';

  const lifeArea = VALID_LIFE_AREAS.includes(payload.life_area)
    ? payload.life_area
    : 'personal_growth';

  const progressMode = VALID_PROGRESS_MODES.includes(payload.progress_mode)
    ? payload.progress_mode
    : 'manual';

  const startDate = payload.start_date ? String(payload.start_date).trim() : null;
  const targetDate = payload.target_date ? String(payload.target_date).trim() : null;

  if (startDate && !isValidDateString(startDate)) {
    throw new Error('La fecha de inicio no es válida (usa formato AAAA-MM-DD).');
  }

  if (targetDate && !isValidDateString(targetDate)) {
    throw new Error('La fecha objetivo no es válida (usa formato AAAA-MM-DD).');
  }

  if (startDate && targetDate && startDate > targetDate) {
    throw new Error('La fecha de inicio debe ser anterior o igual a la fecha objetivo.');
  }

  return {
    title,
    description: String(payload.description || '').trim(),
    life_area: lifeArea,
    timeframe,
    start_date: startDate,
    target_date: targetDate,
    priority,
    status,
    motivation: String(payload.motivation || '').trim(),
    progress: clampProgress(payload.progress ?? 0),
    progress_mode: progressMode,
    notes: String(payload.notes || '').trim(),
  };
}

function enrichGoal(goal) {
  const milestones = db.getAllSync(
    `SELECT *
     FROM goal_milestones
     WHERE goal_id = ?
     ORDER BY completed ASC, position ASC, id ASC`,
    [goal.id]
  );

  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.completed === 1).length;

  const habitStats = db.getAllSync(
    `SELECT COUNT(*) AS count
     FROM habits
     WHERE goal_id = ?`,
    [goal.id]
  );
  const linkedHabitsCount = Number(habitStats?.[0]?.count || 0);

  const milestoneProgress = totalMilestones > 0
    ? Math.round((completedMilestones / totalMilestones) * 100)
    : 0;

  const effectiveProgress =
    goal.progress_mode === 'milestones' && totalMilestones > 0
      ? milestoneProgress
      : clampProgress(goal.progress);

  const nextMilestone = milestones.find(m => m.completed === 0) || null;
  const daysRemaining = goal.target_date ? getDaysUntil(goal.target_date) : null;
  const isOverdue =
    goal.status === 'active' &&
    daysRemaining !== null &&
    daysRemaining < 0;
  const isUpcoming =
    goal.status === 'active' &&
    daysRemaining !== null &&
    daysRemaining >= 0 &&
    daysRemaining <= 14;

  return {
    ...goal,
    progress: effectiveProgress,
    manual_progress: clampProgress(goal.progress),
    milestone_progress: milestoneProgress,
    total_milestones: totalMilestones,
    completed_milestones: completedMilestones,
    linked_habits_count: linkedHabitsCount,
    next_milestone: nextMilestone,
    days_remaining: daysRemaining,
    is_overdue: isOverdue,
    is_upcoming: isUpcoming,
  };
}

function recalculateGoalIfMilestoneMode(goalId) {
  const rows = db.getAllSync(
    'SELECT progress_mode, status FROM goals WHERE id = ?',
    [goalId]
  );
  if (!rows || rows.length === 0) return;

  const goal = rows[0];
  if (goal.progress_mode !== 'milestones') return;

  const milestones = db.getAllSync(
    'SELECT completed FROM goal_milestones WHERE goal_id = ?',
    [goalId]
  );

  const total = milestones.length;
  const completed = milestones.filter(m => m.completed === 1).length;
  const newProgress = total > 0 ? Math.round((completed / total) * 100) : 0;

  db.runSync(
    `UPDATE goals
     SET progress = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [newProgress, goalId]
  );
}

// --------------------------------------------------
// CONSULTAS DE METAS
// --------------------------------------------------

export function getGoals() {
  const rows = db.getAllSync(
    `SELECT * FROM goals
     ORDER BY
       CASE status
         WHEN 'active' THEN 1
         WHEN 'paused' THEN 2
         WHEN 'completed' THEN 3
         ELSE 4
       END,
       CASE priority
         WHEN 'urgent' THEN 1
         WHEN 'high' THEN 2
         WHEN 'medium' THEN 3
         ELSE 4
       END,
       id DESC`
  );
  return rows.map(enrichGoal);
}

export function getActiveGoalsSummary() {
  const rows = db.getAllSync(
    `SELECT id, title, life_area, timeframe, progress, status, target_date
     FROM goals
     WHERE status = 'active'
     ORDER BY
       CASE priority
         WHEN 'urgent' THEN 1
         WHEN 'high' THEN 2
         WHEN 'medium' THEN 3
         ELSE 4
       END,
       id DESC`
  );
  return rows.map(enrichGoal);
}

export function getGoalById(id) {
  if (!id) return null;
  const rows = db.getAllSync('SELECT * FROM goals WHERE id = ?', [id]);
  if (!rows || rows.length === 0) return null;
  return enrichGoal(rows[0]);
}

export function getGoalsStatistics() {
  const goals = getGoals();
  const active = goals.filter(g => g.status === 'active');
  const completed = goals.filter(g => g.status === 'completed');
  const paused = goals.filter(g => g.status === 'paused');

  const avgProgress = active.length > 0
    ? Math.round(active.reduce((sum, g) => sum + (g.progress || 0), 0) / active.length)
    : 0;

  const byTimeframe = {
    short: active.filter(g => g.timeframe === 'short').length,
    medium: active.filter(g => g.timeframe === 'medium').length,
    long: active.filter(g => g.timeframe === 'long').length,
  };

  const overdueCount = active.filter(g => g.is_overdue).length;
  const upcomingCount = active.filter(g => g.is_upcoming).length;

  const totalMilestones = goals.reduce((sum, g) => sum + (g.total_milestones || 0), 0);
  const completedMilestones = goals.reduce((sum, g) => sum + (g.completed_milestones || 0), 0);

  return {
    total: goals.length,
    active: active.length,
    paused: paused.length,
    completed: completed.length,
    averageProgress: avgProgress,
    byTimeframe,
    overdueCount,
    upcomingCount,
    totalMilestones,
    completedMilestones,
  };
}

export function getUpcomingMilestones(limit = 5) {
  return db.getAllSync(
    `SELECT
       m.*,
       g.title AS goal_title,
       g.life_area AS goal_life_area,
       g.timeframe AS goal_timeframe
     FROM goal_milestones m
     INNER JOIN goals g ON g.id = m.goal_id
     WHERE m.completed = 0
       AND g.status = 'active'
     ORDER BY
       CASE WHEN m.target_date IS NULL OR m.target_date = '' THEN 1 ELSE 0 END,
       m.target_date ASC,
       m.position ASC,
       m.id ASC
     LIMIT ?`,
    [limit]
  );
}

// --------------------------------------------------
// CRUD DE METAS
// --------------------------------------------------

export function createGoal(payload) {
  const data = validateGoalPayload(payload);
  const today = getLocalDate();

  const statement = db.prepareSync(`
    INSERT INTO goals (
      title,
      description,
      life_area,
      timeframe,
      start_date,
      target_date,
      priority,
      status,
      motivation,
      progress,
      progress_mode,
      notes,
      created_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `);

  try {
    const result = statement.executeSync([
      data.title,
      data.description,
      data.life_area,
      data.timeframe,
      data.start_date || today,
      data.target_date,
      data.priority,
      data.status,
      data.motivation,
      data.progress,
      data.progress_mode,
      data.notes,
    ]);
    return getGoalById(result.lastInsertRowId);
  } finally {
    statement.finalizeSync();
  }
}

export function updateGoal(id, payload) {
  const existing = getGoalById(id);
  if (!existing) {
    throw new Error('No se encontró la meta solicitada.');
  }

  const data = validateGoalPayload({ ...existing, ...payload });

  db.runSync(
    `UPDATE goals
     SET title = ?,
         description = ?,
         life_area = ?,
         timeframe = ?,
         start_date = ?,
         target_date = ?,
         priority = ?,
         status = ?,
         motivation = ?,
         progress = ?,
         progress_mode = ?,
         notes = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      data.title,
      data.description,
      data.life_area,
      data.timeframe,
      data.start_date,
      data.target_date,
      data.priority,
      data.status,
      data.motivation,
      data.progress,
      data.progress_mode,
      data.notes,
      id,
    ]
  );

  if (data.progress_mode === 'milestones') {
    recalculateGoalIfMilestoneMode(id);
  }

  return getGoalById(id);
}

export function updateGoalNotes(id, notes) {
  db.runSync(
    `UPDATE goals
     SET notes = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [String(notes || ''), id]
  );
  return getGoalById(id);
}

export function logGoalProgress(goalId, progressValue, note = '') {
  const value = clampProgress(progressValue);
  const today = getLocalDate();

  db.runSync(
    `INSERT INTO goal_progress_logs (goal_id, progress_value, note, log_date)
     VALUES (?, ?, ?, ?)`,
    [goalId, value, String(note || '').trim(), today]
  );

  db.runSync(
    `UPDATE goals
     SET progress = ?,
         status = CASE WHEN ? = 100 AND status = 'active' THEN 'completed' ELSE status END,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [value, value, goalId]
  );

  return getGoalById(goalId);
}

export function getGoalProgressLogs(goalId) {
  return db.getAllSync(
    `SELECT *
     FROM goal_progress_logs
     WHERE goal_id = ?
     ORDER BY log_date DESC, id DESC
     LIMIT 30`,
    [goalId]
  );
}

export function deleteGoal(id) {
  // Desvincular hábitos opcionalmente asociados sin borrarlos
  db.runSync('UPDATE habits SET goal_id = NULL WHERE goal_id = ?', [id]);
  db.runSync('DELETE FROM goal_milestones WHERE goal_id = ?', [id]);
  db.runSync('DELETE FROM goal_progress_logs WHERE goal_id = ?', [id]);
  db.runSync('DELETE FROM goals WHERE id = ?', [id]);
}

// --------------------------------------------------
// HITOS / ETAPAS DE UNA META
// --------------------------------------------------

export function getGoalMilestones(goalId) {
  return db.getAllSync(
    `SELECT *
     FROM goal_milestones
     WHERE goal_id = ?
     ORDER BY completed ASC, position ASC, id ASC`,
    [goalId]
  );
}

export function createMilestone(goalId, payload) {
  const title = String(payload?.title || '').trim();
  if (!title) {
    throw new Error('El nombre del hito es obligatorio.');
  }

  const targetDate = payload.target_date ? String(payload.target_date).trim() : null;
  if (targetDate && !isValidDateString(targetDate)) {
    throw new Error('La fecha del hito no es válida (usa AAAA-MM-DD).');
  }

  const maxPos = db.getAllSync(
    'SELECT COALESCE(MAX(position), -1) AS max_pos FROM goal_milestones WHERE goal_id = ?',
    [goalId]
  );
  const nextPosition = Number(maxPos?.[0]?.max_pos ?? -1) + 1;

  db.runSync(
    `INSERT INTO goal_milestones (goal_id, title, description, target_date, completed, position)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [goalId, title, String(payload.description || '').trim(), targetDate, nextPosition]
  );

  recalculateGoalIfMilestoneMode(goalId);
  return getGoalMilestones(goalId);
}

export function updateMilestone(milestoneId, payload) {
  const rows = db.getAllSync('SELECT * FROM goal_milestones WHERE id = ?', [milestoneId]);
  if (!rows || rows.length === 0) {
    throw new Error('No se encontró el hito.');
  }
  const existing = rows[0];
  const title = String(payload?.title ?? existing.title).trim();
  if (!title) {
    throw new Error('El nombre del hito es obligatorio.');
  }

  const targetDate = payload.target_date !== undefined
    ? (payload.target_date ? String(payload.target_date).trim() : null)
    : existing.target_date;

  if (targetDate && !isValidDateString(targetDate)) {
    throw new Error('La fecha del hito no es válida (usa AAAA-MM-DD).');
  }

  db.runSync(
    `UPDATE goal_milestones
     SET title = ?, description = ?, target_date = ?
     WHERE id = ?`,
    [title, String(payload.description ?? existing.description ?? '').trim(), targetDate, milestoneId]
  );

  return getGoalMilestones(existing.goal_id);
}

export function toggleMilestone(milestoneId) {
  const rows = db.getAllSync('SELECT * FROM goal_milestones WHERE id = ?', [milestoneId]);
  if (!rows || rows.length === 0) return null;
  const milestone = rows[0];
  const nextCompleted = milestone.completed === 1 ? 0 : 1;

  db.runSync(
    `UPDATE goal_milestones
     SET completed = ?,
         completed_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END
     WHERE id = ?`,
    [nextCompleted, nextCompleted, milestoneId]
  );

  recalculateGoalIfMilestoneMode(milestone.goal_id);
  return {
    goalId: milestone.goal_id,
    completed: nextCompleted,
  };
}

export function deleteMilestone(milestoneId) {
  const rows = db.getAllSync('SELECT goal_id FROM goal_milestones WHERE id = ?', [milestoneId]);
  if (!rows || rows.length === 0) return;
  const goalId = rows[0].goal_id;

  db.runSync('DELETE FROM goal_milestones WHERE id = ?', [milestoneId]);
  recalculateGoalIfMilestoneMode(goalId);
}

