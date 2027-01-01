// src/features/habits/components/HabitDetailView.js

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../styles/ThemeContext';
import { DAY_NAMES, formatShortDate } from '../../../utils/dateUtils';
import { getHabitDetailedStats } from '../../../database/repositories/habitsRepository';

export default function HabitDetailView({
  habitId,
  refreshKey,
  onBack,
  onEdit,
  onDelete,
  onCompleteFull,
  onCompleteMinimum,
  onUncomplete,
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const stats = useMemo(() => {
    return getHabitDetailedStats(habitId);
  }, [habitId, refreshKey]);

  if (!stats || !stats.habit) return null;

  const {
    habit,
    totalCompletions,
    fullCompletions,
    minimumCompletions,
    currentStreak,
    bestStreak,
    rate30,
    calendarDays,
    recentHistory,
  } = stats;

  const completedToday = habit.completed === 1;
  const todayMode = habit.today_completion_mode;
  const hasMinVersion = Boolean(habit.minimum_version && habit.minimum_version.trim());

  const getCellStyle = (status) => {
    if (status === 'full') return { bg: colors.success, text: '#FFFFFF' };
    if (status === 'minimum') return { bg: colors.ai, text: '#FFFFFF' };
    if (status === 'missed') return { bg: colors.surfaceSecondary, text: colors.textSecondary };
    if (status === 'future') return { bg: 'transparent', text: colors.textSecondary };
    return { bg: colors.background, text: colors.textSecondary };
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 36),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Barra superior */}
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack}
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => onEdit(habit)}
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="create-outline" size={19} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => onDelete(habit)}
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="trash-outline" size={19} color={colors.danger} />
            </Pressable>
          </View>
        </View>

        {/* Cabecera del hábito */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.tagRow}>
            <Text style={[styles.categoryTag, { color: colors.success }]}>
              {habit.category.toUpperCase()}
            </Text>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>
              {habit.frequency}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{habit.title}</Text>

          {!!habit.description && (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {habit.description}
            </Text>
          )}

          {!!habit.goal_title && (
            <View style={[styles.goalPill, { backgroundColor: colors.goalLight }]}>
              <Ionicons name="flag-outline" size={14} color={colors.goal} />
              <Text style={[styles.goalPillText, { color: colors.goal }]}>
                Apoya la meta: {habit.goal_title}
              </Text>
            </View>
          )}

          {/* Registro de hoy */}
          <View style={styles.todayActions}>
            {completedToday ? (
              <Pressable
                onPress={() => onUncomplete(habit.id)}
                style={[
                  styles.primaryBtn,
                  {
                    backgroundColor:
                      todayMode === 'minimum' ? colors.ai : colors.success,
                  },
                ]}
              >
                <Ionicons
                  name={todayMode === 'minimum' ? 'leaf' : 'checkmark-circle'}
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.primaryBtnText}>
                  {todayMode === 'minimum'
                    ? 'Completado hoy (Versión mínima)'
                    : 'Completado hoy'}
                </Text>
              </Pressable>
            ) : (
              <>
                <Pressable
                  onPress={() => onCompleteFull(habit.id)}
                  style={[styles.primaryBtn, { backgroundColor: colors.success, flex: 1 }]}
                >
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Versión habitual</Text>
                </Pressable>
                {hasMinVersion && (
                  <Pressable
                    onPress={() => onCompleteMinimum(habit.id)}
                    style={[styles.primaryBtn, { backgroundColor: colors.ai, flex: 1 }]}
                  >
                    <Ionicons name="leaf-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>Versión mínima</Text>
                  </Pressable>
                )}
              </>
            )}
          </View>
        </View>

        {/* Comparativa Habitual vs Versión mínima */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Configuración de constancia
          </Text>

          <View style={styles.dualGrid}>
            <View
              style={[
                styles.versionBox,
                { backgroundColor: colors.successLight },
              ]}
            >
              <Ionicons name="flash-outline" size={16} color={colors.success} />
              <Text style={[styles.versionLabel, { color: colors.success }]}>
                Versión habitual
              </Text>
              <Text style={[styles.versionValue, { color: colors.text }]}>
                {habit.target_minutes > 0
                  ? `${habit.target_minutes} minutos`
                  : 'Según tu objetivo'}
              </Text>
            </View>

            <View
              style={[
                styles.versionBox,
                { backgroundColor: hasMinVersion ? colors.aiLight : colors.background },
              ]}
            >
              <Ionicons
                name="leaf-outline"
                size={16}
                color={hasMinVersion ? colors.ai : colors.textSecondary}
              />
              <Text
                style={[
                  styles.versionLabel,
                  { color: hasMinVersion ? colors.ai : colors.textSecondary },
                ]}
              >
                Versión mínima
              </Text>
              <Text
                style={[styles.versionValue, { color: colors.text }]}
                numberOfLines={2}
              >
                {hasMinVersion
                  ? `${habit.minimum_version}${habit.minimum_minutes > 0 ? ` (${habit.minimum_minutes}m)` : ''}`
                  : 'No definida aún'}
              </Text>
            </View>
          </View>

          {habit.reminder_enabled === 1 && !!habit.reminder_time && (
            <View style={[styles.reminderRow, { borderColor: colors.border }]}>
              <Ionicons name="notifications-outline" size={16} color={colors.primary} />
              <Text style={[styles.reminderText, { color: colors.text }]}>
                Recordatorio configurado a las{' '}
                <Text style={{ fontWeight: '700' }}>{habit.reminder_time}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* Estadísticas individuales */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Estadísticas individuales
          </Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.statValue, { color: colors.fitness }]}>
                {currentStreak}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Racha actual
              </Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {bestStreak}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Mejor racha
              </Text>
            </View>

            <View style={[styles.statBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {rate30}%
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Últimos 30d
              </Text>
            </View>
          </View>

          <View style={styles.splitRow}>
            <Text style={[styles.splitText, { color: colors.textSecondary }]}>
              Total: <Text style={{ color: colors.text, fontWeight: '700' }}>{totalCompletions}</Text>
            </Text>
            <Text style={[styles.splitText, { color: colors.success }]}>
              Habitual: {fullCompletions}
            </Text>
            <Text style={[styles.splitText, { color: colors.ai }]}>
              Mínima: {minimumCompletions}
            </Text>
          </View>
        </View>

        {/* Calendario visual (5 semanas) */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Calendario de constancia (5 semanas)
          </Text>

          <View style={styles.weekHeader}>
            {DAY_NAMES.map(name => (
              <Text
                key={name}
                style={[styles.weekDayLabel, { color: colors.textSecondary }]}
              >
                {name}
              </Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {calendarDays.map(day => {
              const cell = getCellStyle(day.status);
              return (
                <View
                  key={day.date}
                  style={[
                    styles.calendarCell,
                    {
                      backgroundColor: cell.bg,
                      borderColor: day.isToday ? colors.primary : 'transparent',
                      borderWidth: day.isToday ? 2 : 0,
                      opacity: day.status === 'future' ? 0.35 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarDayNum,
                      {
                        color: cell.text,
                        fontWeight: day.isToday ? '800' : '600',
                      },
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                Habitual
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.ai }]} />
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                Mínima
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: colors.surfaceSecondary },
                ]}
              />
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                Pendiente
              </Text>
            </View>
          </View>
        </View>

        {/* Historial reciente */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Historial reciente
          </Text>

          {recentHistory.length === 0 ? (
            <Text style={[styles.caption, { color: colors.textSecondary }]}>
              Aún no hay registros para este hábito.
            </Text>
          ) : (
            recentHistory.map(entry => {
              const isMin = entry.completion_mode === 'minimum';
              return (
                <View
                  key={entry.completion_date}
                  style={[styles.historyRow, { borderColor: colors.border }]}
                >
                  <Ionicons
                    name={isMin ? 'leaf' : 'checkmark-circle'}
                    size={16}
                    color={isMin ? colors.ai : colors.success}
                  />
                  <Text style={[styles.historyDate, { color: colors.text }]}>
                    {formatShortDate(entry.completion_date, true)}
                  </Text>
                  <Text
                    style={[
                      styles.historyMode,
                      { color: isMin ? colors.ai : colors.success },
                    ]}
                  >
                    {isMin ? 'Versión mínima' : 'Habitual'}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, gap: 14 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  topActions: { flexDirection: 'row', gap: 10 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryTag: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  caption: { fontSize: 11 },
  title: { fontSize: 22, fontWeight: '800' },
  description: { fontSize: 13, lineHeight: 20 },
  goalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  goalPillText: { fontSize: 12, fontWeight: '700' },
  todayActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  dualGrid: { flexDirection: 'row', gap: 10 },
  versionBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    gap: 5,
  },
  versionLabel: { fontSize: 11, fontWeight: '700' },
  versionValue: { fontSize: 12, fontWeight: '600', lineHeight: 17 },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  reminderText: { fontSize: 12 },
  statsGrid: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 3,
  },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11 },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 4,
  },
  splitText: { fontSize: 12, fontWeight: '600' },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  weekDayLabel: {
    width: '13%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 6,
  },
  calendarCell: {
    width: '13%',
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayNum: { fontSize: 12 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingTop: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 4 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyDate: { flex: 1, fontSize: 13, fontWeight: '600' },
  historyMode: { fontSize: 11, fontWeight: '700' },
});

