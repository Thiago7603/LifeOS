import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HabitCard({
  item,
  isTodayRoutine,
  colors,
  onPress,
  onEdit,
  onDelete,
  onToggle,
  onCompleteMinimum,
}) {
  const isWeekly = item.frequency_type === 'weekly';
  const isSpecificDays = item.frequency_type === 'specific_days';
  const isCompletedMinimum = item.completed === 1 && item.today_completion_mode === 'minimum';
  const hasMinimumVersion = Boolean(item.minimum_version && item.minimum_version.trim());
  const weeklyPercent = isWeekly
    ? Math.min(
        100,
        Math.round(((item.weeklyCompletionsCount || 0) / (item.weeklyTarget || 1)) * 100)
      )
    : 0;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onPress?.(item)}
      style={[
        styles.habitCard,
        {
          backgroundColor: colors.surface,
          borderColor: isTodayRoutine ? 'transparent' : colors.border,
          borderWidth: isTodayRoutine ? 0 : 1,
        },
      ]}
    >
      <View style={styles.habitInfo}>
        {/* Cabecera de la tarjeta: Categoría, frecuencia y acciones */}
        <View style={styles.habitMetaRow}>
          <View style={styles.habitHeaderLeft}>
            <Text style={[styles.habitCategory, { color: colors.primary }]}>
              {item.category.toUpperCase()}
            </Text>
            <Text style={[styles.habitFrequencyPill, { color: colors.textSecondary }]}>
              • {item.frequency}
            </Text>
          </View>

          <View style={styles.habitActionsRow}>
            <TouchableOpacity
              onPress={() => onEdit(item)}
              style={styles.actionIconButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Editar hábito"
            >
              <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onDelete(item)}
              style={styles.actionIconButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Eliminar hábito"
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nombre y descripción */}
        <Text style={[styles.habitName, { color: colors.text }]}>{item.title}</Text>
        {item.description ? (
          <Text
            style={[styles.habitDescription, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}

        {/* Meta diaria en minutos, recordatorio y vínculo opcional a meta */}
        <View style={styles.metaBadgesRow}>
          <Text style={[styles.habitDetails, { color: colors.textSecondary }]}>
            {item.target_minutes > 0 ? `Habitual: ${item.target_minutes} min` : 'Sin duración fija'}
          </Text>

          {item.reminder_enabled === 1 && !!item.reminder_time && (
            <View
              style={[
                styles.miniBadge,
                { backgroundColor: colors.surfaceSecondary },
              ]}
            >
              <Ionicons name="notifications-outline" size={11} color={colors.textSecondary} />
              <Text style={[styles.miniBadgeText, { color: colors.textSecondary }]}>
                {item.reminder_time}
              </Text>
            </View>
          )}
        </View>

        {!!item.goal_title && (
          <View
            style={[
              styles.goalLinkBadge,
              { backgroundColor: colors.goalLight },
            ]}
          >
            <Ionicons name="flag-outline" size={11} color={colors.goal} />
            <Text
              style={[styles.goalLinkText, { color: colors.goal }]}
              numberOfLines={1}
            >
              {item.goal_title}
            </Text>
          </View>
        )}

        {/* Versión mínima del hábito */}
        {hasMinimumVersion && (
          <View
            style={[
              styles.minVersionRow,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <View style={styles.minVersionInfo}>
              <Ionicons name="leaf-outline" size={12} color={colors.ai} />
              <Text
                style={[styles.minVersionText, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                Mínima: {item.minimum_version}
                {item.minimum_minutes > 0 ? ` (${item.minimum_minutes}m)` : ''}
              </Text>
            </View>

            {item.completed === 0 && onCompleteMinimum && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation?.();
                  onCompleteMinimum(item.id);
                }}
                style={[
                  styles.minCompleteBtn,
                  { backgroundColor: colors.aiLight },
                ]}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={[styles.minCompleteBtnText, { color: colors.ai }]}>
                  Hacer mínima
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Progreso de metas semanales */}
        {isWeekly && (
          <View
            style={[
              styles.weeklyProgressContainer,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <View style={styles.weeklyProgressHeader}>
              <Text
                style={[
                  styles.weeklyProgressText,
                  {
                    color: item.isWeeklyGoalMet ? colors.success : colors.text,
                  },
                ]}
              >
                {item.weeklyCompletionsCount} de {item.weeklyTarget} veces completadas
              </Text>

              {item.isWeeklyGoalMet && (
                <View
                  style={[
                    styles.goalMetBadge,
                    { backgroundColor: colors.successLight },
                  ]}
                >
                  <Ionicons name="checkmark-done" size={12} color={colors.success} />
                  <Text style={[styles.goalMetText, { color: colors.success }]}>
                    Meta alcanzada
                  </Text>
                </View>
              )}
            </View>

            <View
              style={[
                styles.weeklyProgressBarBg,
                { backgroundColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.weeklyProgressBarFill,
                  {
                    width: `${weeklyPercent}%`,
                    backgroundColor: item.isWeeklyGoalMet ? colors.success : colors.primary,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* Badge informativo para hábitos fuera de la rutina de hoy */}
        {!isTodayRoutine && (
          <View
            style={[
              styles.scheduleBadge,
              {
                backgroundColor: item.isWeeklyGoalMet
                  ? colors.successLight
                  : colors.surfaceSecondary,
              },
            ]}
          >
            <Ionicons
              name={item.isWeeklyGoalMet ? 'trophy-outline' : 'calendar-outline'}
              size={13}
              color={item.isWeeklyGoalMet ? colors.success : colors.textSecondary}
            />
            <Text
              style={[
                styles.scheduleBadgeText,
                {
                  color: item.isWeeklyGoalMet ? colors.success : colors.textSecondary,
                },
              ]}
            >
              {item.isWeeklyGoalMet
                ? `Meta semanal cumplida (${item.weeklyCompletionsCount}/${item.weeklyTarget})`
                : isSpecificDays
                  ? `Programado: ${item.frequency}`
                  : 'No programado para hoy'}
            </Text>
          </View>
        )}

        {/* Contador de racha */}
        <View style={styles.streakRow}>
          <Text style={[styles.habitStreak, { color: colors.fitness }]}>
            🔥 {item.streak}{' '}
            {item.frequency_type === 'weekly'
              ? 'semanas seguidas'
              : item.frequency_type === 'specific_days'
                ? 'cumplimientos seguidos'
                : 'días de racha'}
          </Text>

          {isCompletedMinimum && (
            <View style={[styles.miniBadge, { backgroundColor: colors.aiLight }]}>
              <Ionicons name="leaf" size={10} color={colors.ai} />
              <Text style={[styles.miniBadgeText, { color: colors.ai }]}>
                Versión mínima
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Botón de cumplimiento diario */}
      <TouchableOpacity
        style={[
          styles.checkButton,
          { borderColor: colors.border },
          item.completed === 1 && {
            backgroundColor: isCompletedMinimum ? colors.ai : colors.success,
            borderColor: isCompletedMinimum ? colors.ai : colors.success,
          },
        ]}
        onPress={(e) => {
          e.stopPropagation?.();
          onToggle(item.id, item.completed, 'full');
        }}
        accessibilityLabel={`Marcar hábito ${item.title} como ${
          item.completed === 1 ? 'pendiente' : 'completado'
        }`}
      >
        {item.completed === 1 && (
          <Ionicons
            name={isCompletedMinimum ? 'leaf' : 'checkmark'}
            size={18}
            color="#fff"
          />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  habitCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitInfo: {
    flex: 1,
  },
  habitMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  habitHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 8,
  },
  habitCategory: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  habitFrequencyPill: {
    fontSize: 11,
    fontWeight: '500',
    marginLeft: 4,
  },
  habitActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionIconButton: {
    padding: 4,
  },
  habitName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  habitDescription: {
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 18,
  },
  habitDetails: {
    fontSize: 12,
    marginBottom: 6,
  },
  habitStreak: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  checkButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 14,
  },
  weeklyProgressContainer: {
    borderRadius: 8,
    padding: 8,
    marginVertical: 4,
  },
  weeklyProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  weeklyProgressText: {
    fontSize: 12,
    fontWeight: '700',
  },
  goalMetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  goalMetText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  weeklyProgressBarBg: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  weeklyProgressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  scheduleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    marginVertical: 4,
  },
  scheduleBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  metaBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  miniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  miniBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  goalLinkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
    maxWidth: '100%',
  },
  goalLinkText: {
    fontSize: 11,
    fontWeight: '600',
  },
  minVersionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginVertical: 4,
  },
  minVersionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  minVersionText: {
    fontSize: 11,
    flex: 1,
  },
  minCompleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  minCompleteBtnText: {
    fontSize: 10,
    fontWeight: '700',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
});

