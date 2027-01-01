// app/(tabs)/index.js
// Dashboard evolutivo de LifeOS: responde visualmente a
// "¿Cómo va mi día y qué debo priorizar?" con datos reales de SQLite.

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';

import ScreenContainer from '../../src/components/common/ScreenContainer';
import { useTheme } from '../../src/styles/ThemeContext';
import {
  formatSpanishDateLong,
  formatShortDate,
  getGreetingByHour,
  getLocalDate,
} from '../../src/utils/dateUtils';
import {
  getHabits,
  toggleHabitCompletion,
} from '../../src/database/repositories/habitsRepository';
import {
  getActiveGoalsSummary,
  getUpcomingMilestones,
} from '../../src/database/repositories/goalsRepository';
import { getUserProfile } from '../../src/database/repositories/profileRepository';
import { getDailyInspiration } from '../../src/features/ai/constants/aiConstants';
import { getLifeAreaMeta } from '../../src/features/goals/constants/goalConstants';

export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [profile, setProfile] = useState(null);
  const [todayHabits, setTodayHabits] = useState([]);
  const [activeGoals, setActiveGoals] = useState([]);
  const [upcomingMilestones, setUpcomingMilestones] = useState([]);

  const loadDashboard = useCallback(() => {
    try {
      const userProfile = getUserProfile();
      const allHabits = getHabits();
      const goals = getActiveGoalsSummary();
      const milestones = getUpcomingMilestones(3);

      setProfile(userProfile);
      setTodayHabits(allHabits.filter(h => h.isScheduledToday));
      setActiveGoals(goals);
      setUpcomingMilestones(milestones);
    } catch (err) {
      console.error('Error cargando dashboard:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const handleQuickToggleHabit = (habit) => {
    const nextStatus = habit.completed === 1 ? 0 : 1;
    toggleHabitCompletion(habit.id, nextStatus, 'full');
    loadDashboard();
  };

  const handleQuickCompleteMinimum = (habit) => {
    toggleHabitCompletion(habit.id, 1, 'minimum');
    loadDashboard();
  };

  const now = new Date();
  const todayStr = getLocalDate(now);
  const dateLabel = formatSpanishDateLong(now);
  const greeting = getGreetingByHour(now);
  const displayName = profile?.display_name && profile.display_name !== 'Usuario LifeOS'
    ? `, ${profile.display_name.split(' ')[0]}`
    : '';

  const totalToday = todayHabits.length;
  const completedToday = todayHabits.filter(h => h.completed === 1).length;
  const dayProgress = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  const inspiration = getDailyInspiration(todayStr);
  const motivationStyle = profile?.ai_motivation_style || 'both';
  const showFaith = motivationStyle === 'both' || motivationStyle === 'faith';

  const topPriorities = [];
  if (profile?.daily_focus_note?.trim()) {
    topPriorities.push({
      id: 'focus',
      label: profile.daily_focus_note.trim(),
      tag: 'Enfoque de hoy',
      color: colors.primary,
      icon: 'locate-outline',
    });
  }
  upcomingMilestones.slice(0, 2).forEach(m => {
    topPriorities.push({
      id: `m-${m.id}`,
      label: m.title,
      tag: m.goal_title,
      color: colors.goal,
      icon: 'flag-outline',
    });
  });

  return (
    <ScreenContainer>
      {/* Encabezado (conservado del diseño original) */}
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="layers" size={23} color="#FFFFFF" />
          </View>

          <View>
            <Text style={styles.brandName}>LifeOS</Text>
            <Text style={styles.subtitle}>Tu sistema de crecimiento</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          hitSlop={8}
          style={[
            styles.headerAction,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessibilityLabel="Ir a perfil"
        >
          <Ionicons name="person-outline" size={19} color={colors.text} />
        </Pressable>
      </View>

      {/* Saludo personalizado y fecha real */}
      <View style={styles.greeting}>
        <Text style={styles.date}>{dateLabel}</Text>
        <Text style={styles.title}>
          {greeting}{displayName}
        </Text>
        <Text style={styles.description}>
          ¿Cómo va tu día y en qué vale la pena enfocar tu energía hoy?
        </Text>
      </View>

      {/* Resumen y progreso del día */}
      <View style={styles.card}>
        <View style={styles.row}>
          <View>
            <Text style={styles.cardTitle}>Progreso de hoy</Text>
            <Text style={styles.mutedSmall}>
              {totalToday > 0
                ? `${completedToday} de ${totalToday} hábitos cumplidos`
                : 'Aún no tienes hábitos programados para hoy'}
            </Text>
          </View>
          <Text style={styles.percentage}>{dayProgress}%</Text>
        </View>

        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: `${dayProgress}%` }]} />
        </View>

        <View style={styles.summaryRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/habits')}
            style={styles.summaryPill}
          >
            <Ionicons name="checkmark-circle" size={15} color={colors.success} />
            <Text style={styles.summaryText}>
              {completedToday}/{totalToday} hábitos
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/goals')}
            style={styles.summaryPill}
          >
            <Ionicons name="flag" size={14} color={colors.goal} />
            <Text style={styles.summaryText}>
              {activeGoals.length} {activeGoals.length === 1 ? 'meta activa' : 'metas activas'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Prioridades personales */}
      {topPriorities.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Prioridades de hoy</Text>
          </View>
          <View style={styles.card}>
            {topPriorities.map((item, idx) => (
              <View
                key={item.id}
                style={[
                  styles.priorityRow,
                  idx < topPriorities.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                    paddingBottom: 10,
                  },
                ]}
              >
                <View
                  style={[
                    styles.priorityIcon,
                    { backgroundColor: `${item.color}18` },
                  ]}
                >
                  <Ionicons name={item.icon} size={16} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.priorityLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.mutedSmall} numberOfLines={1}>
                    {item.tag}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Hábitos de hoy (interacción rápida) */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Hábitos diarios</Text>
          <Pressable onPress={() => router.push('/(tabs)/habits')} hitSlop={8}>
            <Text style={styles.linkText}>Ver todos</Text>
          </Pressable>
        </View>

        {todayHabits.length === 0 ? (
          <Pressable
            onPress={() => router.push('/(tabs)/habits')}
            style={styles.emptyCard}
          >
            <Ionicons name="checkmark-circle-outline" size={28} color={colors.success} />
            <Text style={styles.emptyTitle}>Empieza con un hábito pequeño</Text>
            <Text style={[styles.muted, { textAlign: 'center' }]}>
              La constancia diaria sostiene tus metas. Toca aquí para crear tu primer hábito.
            </Text>
          </Pressable>
        ) : (
          <View style={styles.card}>
            {todayHabits.slice(0, 4).map((habit, idx) => {
              const done = habit.completed === 1;
              const isMin = done && habit.today_completion_mode === 'minimum';
              const hasMin = Boolean(habit.minimum_version?.trim());
              return (
                <View
                  key={habit.id}
                  style={[
                    styles.habitRow,
                    idx < Math.min(todayHabits.length, 4) - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.border,
                      paddingBottom: 10,
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => handleQuickToggleHabit(habit)}
                    style={[
                      styles.checkCircle,
                      {
                        borderColor: done
                          ? (isMin ? colors.ai : colors.success)
                          : colors.border,
                        backgroundColor: done
                          ? (isMin ? colors.ai : colors.success)
                          : 'transparent',
                      },
                    ]}
                  >
                    {done && (
                      <Ionicons
                        name={isMin ? 'leaf' : 'checkmark'}
                        size={14}
                        color="#FFFFFF"
                      />
                    )}
                  </Pressable>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.habitTitle,
                        done && {
                          color: colors.textSecondary,
                          textDecorationLine: 'line-through',
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {habit.title}
                    </Text>
                    <Text style={styles.mutedSmall} numberOfLines={1}>
                      {isMin
                        ? 'Versión mínima completada'
                        : `🔥 ${habit.streak} · ${habit.target_minutes || 0} min`}
                    </Text>
                  </View>

                  {!done && hasMin && (
                    <Pressable
                      onPress={() => handleQuickCompleteMinimum(habit)}
                      style={[
                        styles.minBtn,
                        { backgroundColor: colors.aiLight },
                      ]}
                    >
                      <Text style={[styles.minBtnText, { color: colors.ai }]}>
                        Mínima
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* Metas activas y próximos hitos */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Metas activas</Text>
          <Pressable onPress={() => router.push('/(tabs)/goals')} hitSlop={8}>
            <Text style={[styles.linkText, { color: colors.goal }]}>Gestionar</Text>
          </Pressable>
        </View>

        {activeGoals.length === 0 ? (
          <Pressable
            onPress={() => router.push('/(tabs)/goals')}
            style={styles.emptyCard}
          >
            <Ionicons name="flag-outline" size={28} color={colors.goal} />
            <Text style={styles.emptyTitle}>Define tu dirección</Text>
            <Text style={[styles.muted, { textAlign: 'center' }]}>
              Crea metas a corto, mediano o largo plazo para dar sentido a tus hábitos diarios.
            </Text>
          </Pressable>
        ) : (
          <View style={styles.goalsList}>
            {activeGoals.slice(0, 3).map(goal => {
              const area = getLifeAreaMeta(goal.life_area);
              return (
                <Pressable
                  key={goal.id}
                  onPress={() => router.push('/(tabs)/goals')}
                  style={styles.goalMiniCard}
                >
                  <View style={styles.row}>
                    <View style={styles.goalTitleRow}>
                      <View
                        style={[
                          styles.goalIconWrap,
                          { backgroundColor: colors.goalLight },
                        ]}
                      >
                        <Ionicons name={area.icon} size={15} color={colors.goal} />
                      </View>
                      <Text style={styles.goalMiniTitle} numberOfLines={1}>
                        {goal.title}
                      </Text>
                    </View>
                    <Text style={styles.goalPct}>{goal.progress}%</Text>
                  </View>

                  <View style={styles.goalProgressTrack}>
                    <View
                      style={[
                        styles.goalProgressFill,
                        { width: `${goal.progress}%` },
                      ]}
                    />
                  </View>

                  {goal.next_milestone ? (
                    <Text style={styles.mutedSmall} numberOfLines={1}>
                      Próximo hito: {goal.next_milestone.title}
                      {goal.next_milestone.target_date
                        ? ` (${formatShortDate(goal.next_milestone.target_date)})`
                        : ''}
                    </Text>
                  ) : goal.target_date ? (
                    <Text style={styles.mutedSmall}>
                      Objetivo: {formatShortDate(goal.target_date, true)}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Mensaje diario de motivación / reflexión (Personal + Fe) */}
      <View style={styles.reflectionCard}>
        <View style={styles.row}>
          <View style={styles.rowInline}>
            <Ionicons
              name={showFaith ? 'sunny-outline' : 'bulb-outline'}
              size={18}
              color={colors.ai}
            />
            <Text style={[styles.reflectionLabel, { color: colors.ai }]}>
              {showFaith ? 'REFLEXIÓN DEL DÍA' : 'ENFOQUE DEL DÍA'}
            </Text>
          </View>
        </View>

        <Text style={styles.reflectionText}>
          {showFaith ? inspiration.faith.verse : inspiration.personal.quote}
        </Text>

        {showFaith && (
          <Text style={[styles.reflectionRef, { color: colors.ai }]}>
            {inspiration.faith.reference}
          </Text>
        )}

        <Text style={styles.muted}>
          {showFaith ? inspiration.faith.question : inspiration.personal.question}
        </Text>
      </View>

      {/* Acceso rápido al acompañante IA (conservando estilo destacado del diseño original) */}
      <Pressable
        onPress={() => router.push('/(tabs)/ai')}
        style={({ pressed }) => [styles.aiCard, { opacity: pressed ? 0.92 : 1 }]}
      >
        <View style={styles.row}>
          <View style={styles.rowInline}>
            <Ionicons name="sparkles" size={22} color="#FFFFFF" />
            <Text style={styles.aiTitle}>Acompañante IA</Text>
          </View>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </View>

        <Text style={styles.aiDescription}>
          Revisa tus metas, organiza tu semana o reflexiona con honestidad usando tu contexto personal.
        </Text>

        <Text style={styles.aiStatus}>
          <Ionicons name="shield-checkmark-outline" size={13} /> Memoria personal local · Sin conexión
        </Text>
      </Pressable>
    </ScreenContainer>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 22,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    logo: {
      width: 43,
      height: 43,
      borderRadius: 13,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandName: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 11,
    },
    headerAction: {
      width: 40,
      height: 40,
      borderRadius: 13,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    greeting: {
      marginBottom: 20,
    },
    date: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1,
    },
    title: {
      color: colors.text,
      fontSize: 26,
      fontWeight: '800',
      marginTop: 6,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: 5,
      lineHeight: 19,
    },
    card: {
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 18,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 11,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    rowInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    cardTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    percentage: {
      color: colors.primary,
      fontSize: 22,
      fontWeight: '800',
    },
    progressBackground: {
      height: 8,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 10,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    summaryRow: {
      flexDirection: 'row',
      gap: 10,
    },
    summaryPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.background,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
    },
    summaryText: {
      color: colors.text,
      fontSize: 11.5,
      fontWeight: '600',
    },
    muted: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 18,
    },
    mutedSmall: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 1,
    },
    section: {
      marginTop: 12,
      marginBottom: 6,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
    },
    linkText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
    },
    priorityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    priorityIcon: {
      width: 32,
      height: 32,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    priorityLabel: {
      color: colors.text,
      fontSize: 13.5,
      fontWeight: '700',
    },
    habitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    checkCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    habitTitle: {
      color: colors.text,
      fontSize: 13.5,
      fontWeight: '600',
    },
    minBtn: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
    },
    minBtnText: {
      fontSize: 10.5,
      fontWeight: '700',
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 20,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    goalsList: {
      gap: 10,
    },
    goalMiniCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      gap: 8,
    },
    goalTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      flex: 1,
    },
    goalIconWrap: {
      width: 28,
      height: 28,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    goalMiniTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      flex: 1,
    },
    goalPct: {
      color: colors.goal,
      fontSize: 13,
      fontWeight: '800',
    },
    goalProgressTrack: {
      height: 6,
      borderRadius: 6,
      backgroundColor: colors.surfaceSecondary,
      overflow: 'hidden',
    },
    goalProgressFill: {
      height: '100%',
      borderRadius: 6,
      backgroundColor: colors.goal,
    },
    reflectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginTop: 12,
      gap: 8,
    },
    reflectionLabel: {
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 0.7,
    },
    reflectionText: {
      color: colors.text,
      fontSize: 13.5,
      lineHeight: 20,
      fontStyle: 'italic',
      fontWeight: '500',
    },
    reflectionRef: {
      fontSize: 11.5,
      fontWeight: '700',
    },
    aiCard: {
      backgroundColor: colors.primary,
      borderRadius: 18,
      padding: 18,
      marginTop: 14,
      gap: 10,
    },
    aiTitle: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '800',
    },
    aiDescription: {
      color: '#FFFFFF',
      fontSize: 12.5,
      lineHeight: 19,
    },
    aiStatus: {
      color: '#E5E7FF',
      fontSize: 11,
    },
  });
}
