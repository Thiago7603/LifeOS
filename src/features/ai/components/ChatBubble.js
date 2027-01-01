// src/features/ai/components/ChatBubble.js

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../styles/ThemeContext';

export default function ChatBubble({ message, onSaveToMemory }) {
  const { colors } = useTheme();
  const isUser = message.role === 'user';

  const typeLabel = !isUser
    ? message.message_type === 'verse'
      ? 'Reflexión & Fe'
      : message.message_type === 'action_plan'
        ? 'Plan práctico'
        : message.message_type === 'reflection'
          ? 'Reflexión'
          : 'Acompañante'
    : null;

  return (
    <View style={[styles.wrapper, isUser ? styles.alignRight : styles.alignLeft]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? {
                backgroundColor: colors.primary,
                borderBottomRightRadius: 4,
              }
            : {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderBottomLeftRadius: 4,
              },
        ]}
      >
        {!isUser && (
          <View style={styles.assistantHeader}>
            <View style={[styles.aiDot, { backgroundColor: colors.aiLight }]}>
              <Ionicons name="sparkles" size={11} color={colors.ai} />
            </View>
            <Text style={[styles.assistantLabel, { color: colors.ai }]}>
              {typeLabel}
            </Text>

            {onSaveToMemory && (
              <Pressable
                onPress={() => onSaveToMemory(message)}
                hitSlop={8}
                style={styles.bookmarkBtn}
                accessibilityLabel="Guardar en memoria personal"
              >
                <Ionicons
                  name="bookmark-outline"
                  size={14}
                  color={colors.textSecondary}
                />
              </Pressable>
            )}
          </View>
        )}

        <Text
          style={[
            styles.messageText,
            { color: isUser ? '#FFFFFF' : colors.text },
          ]}
        >
          {message.content}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    flexDirection: 'row',
  },
  alignRight: {
    justifyContent: 'flex-end',
  },
  alignLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '88%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 6,
  },
  assistantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  aiDot: {
    width: 20,
    height: 20,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assistantLabel: {
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  bookmarkBtn: {
    padding: 2,
  },
  messageText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
});

