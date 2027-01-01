// src/database/repositories/aiRepository.js
// Repositorio del Acompañante IA, Conversaciones, Mensajes, Memoria Personal
// y Reflexiones Diarias. Todo persistido localmente en SQLite.

import { db } from '../db';
import { getLocalDate } from '../../utils/dateUtils';

const VALID_MEMORY_CATEGORIES = [
  'preference',
  'reflection',
  'progress',
  'difficulty',
  'decision',
  'note',
];

// --------------------------------------------------
// CONVERSACIONES
// --------------------------------------------------

export function getConversations() {
  return db.getAllSync(
    `SELECT
       c.*,
       (SELECT COUNT(*) FROM ai_messages m WHERE m.conversation_id = c.id) AS message_count,
       (SELECT content FROM ai_messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_message
     FROM ai_conversations c
     ORDER BY c.updated_at DESC, c.id DESC`
  );
}

export function createConversation(title = 'Nueva conversación', topic = 'general') {
  const cleanTitle = String(title || 'Nueva conversación').trim().slice(0, 80);
  const statement = db.prepareSync(
    `INSERT INTO ai_conversations (title, topic, created_at, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
  );
  try {
    const result = statement.executeSync([cleanTitle, topic]);
    return result.lastInsertRowId;
  } finally {
    statement.finalizeSync();
  }
}

export function renameConversation(id, title) {
  const cleanTitle = String(title || '').trim().slice(0, 80);
  if (!cleanTitle) return;
  db.runSync(
    `UPDATE ai_conversations SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [cleanTitle, id]
  );
}

export function deleteConversation(id) {
  db.runSync('DELETE FROM ai_messages WHERE conversation_id = ?', [id]);
  db.runSync('DELETE FROM ai_conversations WHERE id = ?', [id]);
}

export function deleteAllConversations() {
  db.runSync('DELETE FROM ai_messages');
  db.runSync('DELETE FROM ai_conversations');
}

// --------------------------------------------------
// MENSAJES
// --------------------------------------------------

export function getMessages(conversationId) {
  if (!conversationId) return [];
  return db.getAllSync(
    `SELECT * FROM ai_messages
     WHERE conversation_id = ?
     ORDER BY id ASC`,
    [conversationId]
  );
}

export function addMessage(conversationId, role, content, messageType = 'chat') {
  const safeRole = role === 'assistant' ? 'assistant' : 'user';
  const cleanContent = String(content || '').trim();
  if (!cleanContent) {
    throw new Error('El mensaje no puede estar vacío.');
  }

  const statement = db.prepareSync(
    `INSERT INTO ai_messages (conversation_id, role, content, message_type, created_at)
     VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`
  );
  try {
    const result = statement.executeSync([conversationId, safeRole, cleanContent, messageType]);
    db.runSync(
      `UPDATE ai_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [conversationId]
    );
    const rows = db.getAllSync('SELECT * FROM ai_messages WHERE id = ?', [result.lastInsertRowId]);
    return rows?.[0] || null;
  } finally {
    statement.finalizeSync();
  }
}

// --------------------------------------------------
// MEMORIA PERSONAL
// --------------------------------------------------

export function getMemories(category = null) {
  if (category && VALID_MEMORY_CATEGORIES.includes(category)) {
    return db.getAllSync(
      `SELECT * FROM ai_memories WHERE category = ? ORDER BY id DESC`,
      [category]
    );
  }
  return db.getAllSync(`SELECT * FROM ai_memories ORDER BY id DESC`);
}

export function addMemory(category, content, source = 'user') {
  const safeCategory = VALID_MEMORY_CATEGORIES.includes(category)
    ? category
    : 'reflection';
  const cleanContent = String(content || '').trim();
  if (!cleanContent) {
    throw new Error('Escribe el recuerdo o aprendizaje que deseas guardar.');
  }

  const statement = db.prepareSync(
    `INSERT INTO ai_memories (category, content, source, created_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)`
  );
  try {
    const result = statement.executeSync([safeCategory, cleanContent, source]);
    const rows = db.getAllSync('SELECT * FROM ai_memories WHERE id = ?', [result.lastInsertRowId]);
    return rows?.[0] || null;
  } finally {
    statement.finalizeSync();
  }
}

export function deleteMemory(id) {
  db.runSync('DELETE FROM ai_memories WHERE id = ?', [id]);
}

export function clearAllMemories() {
  db.runSync('DELETE FROM ai_memories');
}

// --------------------------------------------------
// REFLEXIONES DIARIAS
// --------------------------------------------------

export function getDailyReflection(dateString = getLocalDate()) {
  const rows = db.getAllSync(
    `SELECT * FROM daily_reflections WHERE reflection_date = ? LIMIT 1`,
    [dateString]
  );
  return rows?.[0] || null;
}

export function getRecentReflections(limit = 7) {
  return db.getAllSync(
    `SELECT * FROM daily_reflections
     WHERE response IS NOT NULL AND TRIM(response) != ''
     ORDER BY reflection_date DESC
     LIMIT ?`,
    [limit]
  );
}

export function saveDailyReflection({
  reflectionDate = getLocalDate(),
  prompt = '',
  response = '',
  mood = null,
  focusType = 'both',
}) {
  const existing = getDailyReflection(reflectionDate);
  if (existing) {
    db.runSync(
      `UPDATE daily_reflections
       SET prompt = ?,
           response = ?,
           mood = ?,
           focus_type = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE reflection_date = ?`,
      [prompt, String(response || '').trim(), mood, focusType, reflectionDate]
    );
  } else {
    db.runSync(
      `INSERT INTO daily_reflections (reflection_date, prompt, response, mood, focus_type)
       VALUES (?, ?, ?, ?, ?)`,
      [reflectionDate, prompt, String(response || '').trim(), mood, focusType]
    );
  }
  return getDailyReflection(reflectionDate);
}

// --------------------------------------------------
// SNAPSHOT DE CONTEXTO PERSONAL PARA LA IA
// --------------------------------------------------

export function buildPersonalContextSnapshot({ includeMemory = true } = {}) {
  const today = getLocalDate();

  const goals = db.getAllSync(
    `SELECT id, title, life_area, timeframe, priority, status, progress, target_date, motivation
     FROM goals
     WHERE status IN ('active', 'paused')
     ORDER BY
       CASE status WHEN 'active' THEN 1 ELSE 2 END,
       CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,
       id DESC`
  );

  const pendingMilestones = db.getAllSync(
    `SELECT m.title, m.target_date, g.title AS goal_title
     FROM goal_milestones m
     INNER JOIN goals g ON g.id = m.goal_id
     WHERE m.completed = 0 AND g.status = 'active'
     ORDER BY
       CASE WHEN m.target_date IS NULL OR m.target_date = '' THEN 1 ELSE 0 END,
       m.target_date ASC
     LIMIT 8`
  );

  const habitsRaw = db.getAllSync(
    `SELECT id, title, category, frequency, frequency_type, target_minutes, minimum_version, goal_id, streak
     FROM habits
     ORDER BY id DESC`
  );

  const todayCompletions = db.getAllSync(
    `SELECT habit_id, completion_mode
     FROM habit_completions
     WHERE completion_date = ?`,
    [today]
  );

  const completedMap = new Map();
  todayCompletions.forEach(c => completedMap.set(c.habit_id, c.completion_mode || 'full'));

  const habits = habitsRaw.map(h => ({
    ...h,
    completedToday: completedMap.has(h.id),
    todayMode: completedMap.get(h.id) || null,
  }));

  const profileRow = db.getAllSync('SELECT * FROM user_profile WHERE id = 1')?.[0] || {};
  const memories = includeMemory ? getMemories().slice(0, 15) : [];
  const reflections = includeMemory ? getRecentReflections(5) : [];

  return {
    today,
    profile: profileRow,
    goals,
    pendingMilestones,
    habits,
    memories,
    reflections,
  };
}

