// src/features/ai/components/DailyReflectionCard.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../styles/ThemeContext';
import { MOOD_OPTIONS } from '../constants/aiConstants';

export default function DailyReflectionCard({
  inspiration,
  dailyReflection,
  motivationStyle = 'both',
  onSaveReflection,
}) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [response, setResponse] = useState(dailyReflection?.response || '');
  const [mood, setMood] = useState(dailyReflection?.mood || null);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setResponse(dailyReflection?.response || '');
    setMood(dailyReflection?.mood || null);
  }, [dailyReflection?.response, dailyReflection?.mood]);

  const showFaith = motivationStyle === 'both' || motivationStyle === 'faith';
  const activePrompt = showFaith
    ? inspiration?.faith?.question
    : inspiration?.personal?.question;

  const hasSavedToday = Boolean(dailyReflection?.response?.trim());

  const handleSave = () => {
    if (!response.trim()) return;
    onSaveReflection?.({
      prompt: activePrompt || '',
      response: response.trim(),
      mood,
      focusType: motivationStyle,
    });
    setSavedFlag(true);
    setTimeout(() => {
      setSavedFlag(false);
      setExpanded(false);
    }, 900);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={styles.headerRow}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.aiLight }]}>
          <Ionicons
            name={hasSavedToday ? 'checkmark-circle' : 'sunny-outline'}
            size={18}
            color={hasSavedToday ? colors.success : colors.ai}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={[styles.eyebrow, { color: colors.ai }]}>
            REFLEXIÓN DIARIA {hasSavedToday ? '· GUARDADA' : ''}
          </Text>
          <Text style={[styles.questionPreview, { color: colors.text }]} numberOfLines={expanded ? 4 : 2}>
            {activePrompt}
          </Text>
        </View>

        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textSecondary}
        />
      </Pressable>

      {expanded && (
        <View style={styles.body}>
          {showFaith && !!inspiration?.faith?.verse && (
            <View
              style={[
                styles.verseBox,
                { backgroundColor: colors.aiLight },
              ]}
            >
              <Text style={[styles.verseText, { color: colors.text }]}>
                {inspiration.faith.verse}
              </Text>
              <Text style={[styles.verseRef, { color: colors.ai }]}>
                — {inspiration.faith.reference}
              </Text>
            </View>
          )}

          {motivationStyle !== 'faith' && !!inspiration?.personal?.quote && (
            <Text style={[styles.personalQuote, { color: colors.textSecondary }]}>
              {inspiration.personal.quote}
            </Text>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.moodRow}
          >
            {MOOD_OPTIONS.map(opt => {
              const selected = mood === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setMood(selected ? null : opt.value)}
                  style={[
                    styles.moodChip,
                    {
                      backgroundColor: selected
                        ? colors.aiLight
                        : colors.background,
                      borderColor: selected ? colors.ai : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={13}
                    color={selected ? colors.ai : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.moodText,
                      { color: selected ? colors.ai : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            multiline
            placeholder="Escribe tu reflexión honesta de hoy..."
            placeholderTextColor={colors.textSecondary}
            value={response}
            onChangeText={setResponse}
          />

          <Pressable
            onPress={handleSave}
            style={[
              styles.saveBtn,
              {
                backgroundColor: savedFlag ? colors.success : colors.ai,
                opacity: response.trim() ? 1 : 0.5,
              },
            ]}
            disabled={!response.trim()}
          >
            <Text style={styles.saveBtnText}>
              {savedFlag ? 'Reflexión guardada' : 'Guardar reflexión'}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  questionPreview: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17,
  },
  body: {
    gap: 10,
    paddingTop: 2,
  },
  verseBox: {
    borderRadius: 12,
    padding: 11,
    gap: 4,
  },
  verseText: {
    fontSize: 12.5,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  verseRef: {
    fontSize: 11,
    fontWeight: '700',
  },
  personalQuote: {
    fontSize: 12,
    lineHeight: 17,
  },
  moodRow: {
    gap: 6,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '600',
  },
  input: {
    minHeight: 70,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    lineHeight: 18,
    textAlignVertical: 'top',
  },
  saveBtn: {
    borderRadius: 11,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
});

