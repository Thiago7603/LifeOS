// app/(tabs)/ai.js
// Acompañante IA de LifeOS — Personalidad BALANCED, motivación BOTH
// (desarrollo personal + fe y espiritualidad) y memoria PERSONAL local.

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/styles/ThemeContext';
import { useAICompanion } from '../../src/features/ai/hooks/useAICompanion';
import { AI_QUICK_ACTIONS } from '../../src/features/ai/constants/aiConstants';
import ChatBubble from '../../src/features/ai/components/ChatBubble';
import DailyReflectionCard from '../../src/features/ai/components/DailyReflectionCard';
import ConversationHistoryModal from '../../src/features/ai/components/ConversationHistoryModal';
import MemoryPanelModal from '../../src/features/ai/components/MemoryPanelModal';

export default function AIScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);

  const {
    profile,
    conversations,
    activeConversationId,
    messages,
    memories,
    dailyReflection,
    inspiration,
    sendMessage,
    startNewConversation,
    selectConversation,
    removeConversation,
    saveMemoryItem,
    removeMemoryItem,
    saveTodayReflection,
  } = useAICompanion();

  const [inputText, setInputText] = useState('');
  const [historyVisible, setHistoryVisible] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 120);
  }, [messages.length, activeConversationId]);

  const handleSend = (overrideText = null) => {
    const text = overrideText !== null ? overrideText : inputText;
    if (!String(text || '').trim()) return;
    sendMessage(text);
    if (overrideText === null) setInputText('');
  };

  const handleSaveMessageToMemory = (message) => {
    const excerpt = String(message.content || '').slice(0, 200);
    Alert.alert(
      'Guardar en memoria personal',
      '¿Deseas recordar este aprendizaje o punto clave para futuras conversaciones?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Guardar',
          onPress: () => {
            saveMemoryItem('reflection', excerpt, 'conversation');
          },
        },
      ]
    );
  };

  const motivationStyle = profile?.ai_motivation_style || 'both';
  const memoryEnabled = Number(profile?.ai_memory_enabled ?? 1) === 1;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Cabecera */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 14),
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.aiAvatar, { backgroundColor: colors.aiLight }]}>
            <Ionicons name="sparkles" size={20} color={colors.ai} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Acompañante IA
            </Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              Equilibrado · {memoryEnabled ? 'Memoria activa' : 'Memoria pausada'}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setMemoryVisible(true)}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
            accessibilityLabel="Memoria personal"
          >
            <Ionicons name="bookmark-outline" size={18} color={colors.ai} />
          </Pressable>

          <Pressable
            onPress={() => setHistoryVisible(true)}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
            accessibilityLabel="Historial de conversaciones"
          >
            <Ionicons name="time-outline" size={18} color={colors.text} />
          </Pressable>

          <Pressable
            onPress={startNewConversation}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.aiLight, borderColor: 'transparent' },
            ]}
            accessibilityLabel="Nueva conversación"
          >
            <Ionicons name="add" size={20} color={colors.ai} />
          </Pressable>
        </View>
      </View>

      {/* Cuerpo del chat */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesScroll}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Reflexión diaria compacta */}
        <View style={styles.reflectionWrap}>
          <DailyReflectionCard
            inspiration={inspiration}
            dailyReflection={dailyReflection}
            motivationStyle={motivationStyle}
            onSaveReflection={saveTodayReflection}
          />
        </View>

        {/* Mensajes */}
        {messages.map(msg => (
          <ChatBubble
            key={msg.id}
            message={msg}
            onSaveToMemory={msg.role === 'assistant' ? handleSaveMessageToMemory : null}
          />
        ))}
      </ScrollView>

      {/* Accesos rápidos y barra de escritura */}
      <View
        style={[
          styles.composerArea,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickActionsRow}
          keyboardShouldPersistTaps="handled"
        >
          {AI_QUICK_ACTIONS.map(action => (
            <Pressable
              key={action.id}
              onPress={() => handleSend(action.label)}
              style={[
                styles.quickChip,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name={action.icon} size={13} color={colors.ai} />
              <Text style={[styles.quickChipText, { color: colors.text }]}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Escribe lo que tienes en mente..."
            placeholderTextColor={colors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={600}
          />

          <Pressable
            onPress={() => handleSend(null)}
            disabled={!inputText.trim()}
            style={[
              styles.sendBtn,
              {
                backgroundColor: inputText.trim()
                  ? colors.ai
                  : colors.surfaceSecondary,
              },
            ]}
            accessibilityLabel="Enviar mensaje"
          >
            <Ionicons
              name="arrow-up"
              size={19}
              color={inputText.trim() ? '#FFFFFF' : colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      <ConversationHistoryModal
        visible={historyVisible}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onClose={() => setHistoryVisible(false)}
        onSelect={selectConversation}
        onNew={startNewConversation}
        onDelete={removeConversation}
      />

      <MemoryPanelModal
        visible={memoryVisible}
        memories={memories}
        memoryEnabled={memoryEnabled}
        onClose={() => setMemoryVisible(false)}
        onAddMemory={saveMemoryItem}
        onDeleteMemory={removeMemoryItem}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  aiAvatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 11,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesScroll: { flex: 1 },
  messagesContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 16,
  },
  reflectionWrap: {
    marginBottom: 14,
  },
  composerArea: {
    borderTopWidth: 1,
    paddingTop: 9,
    gap: 8,
  },
  quickActionsRow: {
    paddingHorizontal: 14,
    gap: 7,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 14,
  },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

