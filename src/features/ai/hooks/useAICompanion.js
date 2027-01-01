// src/features/ai/hooks/useAICompanion.js

import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  getConversations,
  createConversation,
  renameConversation,
  deleteConversation,
  getMessages,
  addMessage,
  getMemories,
  addMemory,
  deleteMemory,
  getDailyReflection,
  saveDailyReflection,
  buildPersonalContextSnapshot,
} from '../../../database/repositories/aiRepository';
import { getUserProfile } from '../../../database/repositories/profileRepository';
import {
  generateCompanionReply,
  buildWelcomeMessage,
} from '../services/companionEngine';
import { getLocalDate } from '../../../utils/dateUtils';
import { getDailyInspiration } from '../constants/aiConstants';

export function useAICompanion() {
  const [profile, setProfile] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [memories, setMemories] = useState([]);
  const [dailyReflection, setDailyReflection] = useState(null);
  const [loading, setLoading] = useState(true);

  const today = getLocalDate();
  const inspiration = getDailyInspiration(today);

  const ensureConversation = useCallback((existingList) => {
    if (existingList && existingList.length > 0) {
      return existingList[0].id;
    }
    const newId = createConversation('Conversación principal', 'general');
    const snapshot = buildPersonalContextSnapshot({ includeMemory: true });
    addMessage(newId, 'assistant', buildWelcomeMessage(snapshot), 'reflection');
    return newId;
  }, []);

  const loadAll = useCallback((preferredConvId = null) => {
    try {
      const userProfile = getUserProfile();
      setProfile(userProfile);

      const mems = getMemories();
      setMemories(mems);

      const reflection = getDailyReflection(today);
      setDailyReflection(reflection);

      let convs = getConversations();
      let targetId = preferredConvId || activeConversationId;

      if (!targetId || !convs.some(c => c.id === targetId)) {
        targetId = ensureConversation(convs);
        convs = getConversations();
      }

      setConversations(convs);
      setActiveConversationId(targetId);
      setMessages(getMessages(targetId));
    } catch (err) {
      console.error('Error cargando Acompañante IA:', err);
    } finally {
      setLoading(false);
    }
  }, [activeConversationId, ensureConversation, today]);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll])
  );

  const sendMessage = useCallback((text) => {
    const clean = String(text || '').trim();
    if (!clean) return;

    let convId = activeConversationId;
    if (!convId) {
      convId = createConversation(clean.slice(0, 42), 'chat');
      setActiveConversationId(convId);
    }

    const currentMsgs = getMessages(convId);
    addMessage(convId, 'user', clean, 'chat');

    // Renombrar automáticamente la conversación si es el primer mensaje del usuario
    const userMsgCount = currentMsgs.filter(m => m.role === 'user').length;
    if (userMsgCount === 0) {
      renameConversation(convId, clean.slice(0, 44));
    }

    const userProfile = getUserProfile();
    const includeMemory = Number(userProfile.ai_memory_enabled ?? 1) === 1;
    const snapshot = buildPersonalContextSnapshot({ includeMemory });

    const reply = generateCompanionReply(clean, snapshot);
    addMessage(convId, 'assistant', reply.content, reply.messageType);

    setConversations(getConversations());
    setMessages(getMessages(convId));
  }, [activeConversationId]);

  const startNewConversation = useCallback(() => {
    const userProfile = getUserProfile();
    const includeMemory = Number(userProfile.ai_memory_enabled ?? 1) === 1;
    const newId = createConversation('Nueva conversación', 'general');
    const snapshot = buildPersonalContextSnapshot({ includeMemory });
    addMessage(newId, 'assistant', buildWelcomeMessage(snapshot), 'reflection');
    setConversations(getConversations());
    setActiveConversationId(newId);
    setMessages(getMessages(newId));
  }, []);

  const selectConversation = useCallback((convId) => {
    setActiveConversationId(convId);
    setMessages(getMessages(convId));
  }, []);

  const removeConversation = useCallback((convId) => {
    deleteConversation(convId);
    const remaining = getConversations();
    const nextId = ensureConversation(remaining);
    setConversations(getConversations());
    setActiveConversationId(nextId);
    setMessages(getMessages(nextId));
  }, [ensureConversation]);

  const saveMemoryItem = useCallback((category, content, source = 'user') => {
    const created = addMemory(category, content, source);
    setMemories(getMemories());
    return created;
  }, []);

  const removeMemoryItem = useCallback((id) => {
    deleteMemory(id);
    setMemories(getMemories());
  }, []);

  const saveTodayReflection = useCallback(({ prompt, response, mood, focusType }) => {
    const saved = saveDailyReflection({
      reflectionDate: today,
      prompt,
      response,
      mood,
      focusType: focusType || profile?.ai_motivation_style || 'both',
    });
    setDailyReflection(saved);
    // Si la memoria está activa y el usuario escribió algo sustancial, guardar en memoria
    if (
      Number(profile?.ai_memory_enabled ?? 1) === 1 &&
      String(response || '').trim().length >= 8
    ) {
      addMemory('reflection', String(response).trim().slice(0, 220), 'system');
      setMemories(getMemories());
    }
    return saved;
  }, [today, profile]);

  return {
    profile,
    conversations,
    activeConversationId,
    messages,
    memories,
    dailyReflection,
    inspiration,
    loading,
    refresh: loadAll,
    sendMessage,
    startNewConversation,
    selectConversation,
    removeConversation,
    saveMemoryItem,
    removeMemoryItem,
    saveTodayReflection,
  };
}

