// src/features/goals/components/GoalCard.js

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../styles/ThemeContext';
import { formatShortDate } from '../../../utils/dateUtils';
import {
  GOAL_TIMEFRAME_LABELS,
  GOAL_STATUS_LABELS,
  GOAL_PRIORITY_LABELS,
  getLifeAreaMeta,
} from '../constants/goalConstants';

export default function GoalCard({ goal, onPress, onEdit }) {
  const { colors } = useTheme();
  if (!goal) return null;

  const area = getLifeAreaMeta(goal.life_area);
  const progress = Math.max(0, Math.min(100, Number(goal.progress || 0)));

  const statusColor = {
    active: colors.goal,
    paused: colors.fitness,
    completed: colors.success,
    archived: colors.textSecondary,
  }[goal.status] || colors.goal;

  const priorityColor = {
    low: colors.success,
    medium: colors.project,
    high: colors.fitness,
    urgent: colors.danger,
  }[goal.priority] || colors.goal;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: goal.is_overdue ? colors.danger : colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      {/* Cabecera: Área de vida + plazo + edición */}
      <View style={styles.topRow}>
        <View style={styles.areaRow}>
          <View style={[styles.areaIcon, { backgroundColor: colors.goalLight }]}>
            <Ionicons name={area.icon} size={18} color={colors.goal} />
          </View>

          <View style={styles.metaTextWrap}>
            <Text style={[styles.areaLabel, { color: colors.goal }]} numberOfLines={1}>
              {area.shortLabel.toUpperCase()}
            </Text>
            <Text style={[styles.timeframeText, { color: colors.textSecondary }]}>
              {GOAL_TIMEFRAME_LABELS[goal.timeframe] || 'Mediano plazo'}
            </Text>
          </View>
        </View>

        <View style={styles.rightTop}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: `${statusColor}18` },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {GOAL_STATUS_LABELS[goal.status] || goal.status}
            </Text>
          </View>

          {onEdit && (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onEdit(goal);
              }}
              hitSlop={8}
              style={styles.editBtn}
              accessibilityLabel="Editar meta"
            >
              <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Título y motivación breve */}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {goal.title}
      </Text>

      {!!goal.motivation && (
        <Text
          style={[styles.motivation, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          “{goal.motivation}”
        </Text>
      )}

      {/* Progreso */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
            Progreso {goal.progress_mode === 'milestones' ? '(por hitos)' : '(manual)'}
          </Text>
          <Text style={[styles.progressValue, { color: statusColor }]}>
            {progress}%
          </Text>
        </View>

        <View
          style={[styles.progressTrack, { backgroundColor: colors.surfaceSecondary }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%`,
                backgroundColor: statusColor,
              },
            ]}
          />
        </View>
      </View>

      {/* Badges inferiores compactos */}
      <View style={styles.footer}>
        <View style={styles.badgesRow}>
          <View style={styles.inlineMeta}>
            <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
            <Text style={[styles.metaSmall, { color: colors.textSecondary }]}>
              {GOAL_PRIORITY_LABELS[goal.priority] || 'Media'}
            </Text>
          </View>

          {goal.total_milestones > 0 && (
            <View style={styles.inlineMeta}>
              <Ionicons name="flag-outline" size={13} color={colors.textSecondary} />
              <Text style={[styles.metaSmall, { color: colors.textSecondary }]}>
                {goal.completed_milestones}/{goal.total_milestones} hitos
              </Text>
            </View>
          )}

          {goal.linked_habits_count > 0 && (
            <View style={styles.inlineMeta}>
              <Ionicons name="repeat-outline" size={13} color={colors.success} />
              <Text style={[styles.metaSmall, { color: colors.success }]}>
                {goal.linked_habits_count} {goal.linked_habits_count === 1 ? 'hábito' : 'hábitos'}
              </Text>
            </View>
          )}
        </View>

        {goal.target_date ? (
          <View style={styles.inlineMeta}>
            <Ionicons
              name={goal.is_overdue ? 'alert-circle-outline' : 'calendar-outline'}
              size={13}
              color={goal.is_overdue ? colors.danger : colors.textSecondary}
            />
            <Text
              style={[
                styles.metaSmall,
                {
                  color: goal.is_overdue ? colors.danger : colors.textSecondary,
                  fontWeight: goal.is_overdue ? '700' : '500',
                },
              ]}
            >
              {goal.is_overdue ? 'Vencida' : formatShortDate(goal.target_date, true)}
            </Text>
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 11,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  areaIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaTextWrap: {
    flex: 1,
  },
  areaLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  timeframeText: {
    fontSize: 11,
    marginTop: 1,
  },
  rightTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  editBtn: {
    padding: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  motivation: {
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 17,
  },
  progressSection: {
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 11,
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 7,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    flex: 1,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaSmall: {
    fontSize: 11,
    fontWeight: '500',
  },
});

