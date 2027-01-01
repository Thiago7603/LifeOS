// src/features/goals/components/GoalDetailView.js

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../styles/ThemeContext';
import { formatShortDate } from '../../../utils/dateUtils';
import {
  getGoalMilestones,
  getGoalProgressLogs,
} from '../../../database/repositories/goalsRepository';
import {
  getHabitsByGoalId,
  toggleHabitCompletion,
} from '../../../database/repositories/habitsRepository';
import {
  GOAL_TIMEFRAME_LABELS,
  GOAL_STATUS_LABELS,
  GOAL_PRIORITY_LABELS,
  getLifeAreaMeta,
} from '../constants/goalConstants';

export default function GoalDetailView({
  goal,
  onBack,
  onEdit,
  onDelete,
  onRecordProgress,
  onSaveNotes,
  onAddMilestone,
  onToggleMilestone,
  onDeleteMilestone,
  onRefresh,
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [milestones, setMilestones] = useState([]);
  const [progressLogs, setProgressLogs] = useState([]);
  const [linkedHabits, setLinkedHabits] = useState([]);

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);

  const [progressDraft, setProgressDraft] = useState(String(goal?.progress ?? 0));
  const [progressNote, setProgressNote] = useState('');
  const [showProgressForm, setShowProgressForm] = useState(false);

  const [notesDraft, setNotesDraft] = useState(goal?.notes || '');
  const [notesSavedFeedback, setNotesSavedFeedback] = useState(false);

  const loadDetails = useCallback(() => {
    if (!goal?.id) return;
    try {
      setMilestones(getGoalMilestones(goal.id));
      setProgressLogs(getGoalProgressLogs(goal.id));
      setLinkedHabits(getHabitsByGoalId(goal.id));
    } catch (err) {
      console.error('Error cargando detalles de meta:', err);
    }
  }, [goal?.id]);

  useEffect(() => {
    loadDetails();
    setProgressDraft(String(goal?.progress ?? 0));
    setNotesDraft(goal?.notes || '');
  }, [goal?.id, goal?.progress, goal?.notes, loadDetails]);

  if (!goal) return null;

  const area = getLifeAreaMeta(goal.life_area);
  const progress = Math.max(0, Math.min(100, Number(goal.progress || 0)));

  const statusColor = {
    active: colors.goal,
    paused: colors.fitness,
    completed: colors.success,
    archived: colors.textSecondary,
  }[goal.status] || colors.goal;

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) {
      Alert.alert('Campo requerido', 'Escribe el nombre del hito.');
      return;
    }
    try {
      onAddMilestone(goal.id, {
        title: newMilestoneTitle.trim(),
        target_date: newMilestoneDate.trim() || null,
      });
      setNewMilestoneTitle('');
      setNewMilestoneDate('');
      setShowMilestoneForm(false);
      loadDetails();
    } catch (err) {
      Alert.alert('Error', err?.message || 'No se pudo agregar el hito.');
    }
  };

  const handleToggleMilestone = (milestoneId) => {
    onToggleMilestone(milestoneId);
    loadDetails();
  };

  const handleDeleteMilestone = (milestone) => {
    Alert.alert(
      'Eliminar hito',
      `¿Deseas eliminar "${milestone.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            onDeleteMilestone(milestone.id);
            loadDetails();
          },
        },
      ]
    );
  };

  const handleSaveProgress = () => {
    const num = Math.max(0, Math.min(100, Number(progressDraft) || 0));
    try {
      onRecordProgress(goal.id, num, progressNote);
      setProgressNote('');
      setShowProgressForm(false);
      loadDetails();
    } catch (err) {
      Alert.alert('Error', err?.message || 'No se pudo registrar el avance.');
    }
  };

  const handleQuickStep = (delta) => {
    const nextVal = Math.max(0, Math.min(100, progress + delta));
    onRecordProgress(goal.id, nextVal, `Actualización rápida (${nextVal}%)`);
    loadDetails();
  };

  const handleSaveNotes = () => {
    onSaveNotes(goal.id, notesDraft);
    setNotesSavedFeedback(true);
    setTimeout(() => setNotesSavedFeedback(false), 1800);
  };

  const handleToggleLinkedHabit = (habit) => {
    const nextStatus = habit.completed === 1 ? 0 : 1;
    toggleHabitCompletion(habit.id, nextStatus, 'full');
    loadDetails();
    onRefresh?.();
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
        keyboardShouldPersistTaps="handled"
      >
        {/* Barra superior */}
        <View style={styles.topBar}>
          <Pressable
            onPress={onBack}
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => onEdit(goal)}
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              hitSlop={8}
            >
              <Ionicons name="create-outline" size={19} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => onDelete(goal)}
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={19} color={colors.danger} />
            </Pressable>
          </View>
        </View>

        {/* Tarjeta principal de la meta */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.metaRow}>
            <View style={[styles.areaBadge, { backgroundColor: colors.goalLight }]}>
              <Ionicons name={area.icon} size={14} color={colors.goal} />
              <Text style={[styles.areaBadgeText, { color: colors.goal }]}>
                {area.label}
              </Text>
            </View>

            <View
              style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}
            >
              <Text style={[styles.statusText, { color: statusColor }]}>
                {GOAL_STATUS_LABELS[goal.status]}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{goal.title}</Text>

          {!!goal.description && (
            <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
              {goal.description}
            </Text>
          )}

          {/* Fechas y plazo */}
          <View style={styles.infoGrid}>
            <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                Plazo
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {GOAL_TIMEFRAME_LABELS[goal.timeframe]}
              </Text>
            </View>

            <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                Prioridad
              </Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {GOAL_PRIORITY_LABELS[goal.priority]}
              </Text>
            </View>

            <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                Objetivo
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: goal.is_overdue ? colors.danger : colors.text },
                ]}
              >
                {goal.target_date ? formatShortDate(goal.target_date, true) : 'Sin fecha'}
              </Text>
            </View>
          </View>
        </View>

        {/* Motivación */}
        {!!goal.motivation && (
          <View
            style={[
              styles.motivationCard,
              { backgroundColor: colors.goalLight, borderColor: `${colors.goal}35` },
            ]}
          >
            <View style={styles.sectionInline}>
              <Ionicons name="compass-outline" size={18} color={colors.goal} />
              <Text style={[styles.motivationTitle, { color: colors.goal }]}>
                Por qué quiero conseguirla
              </Text>
            </View>
            <Text style={[styles.motivationText, { color: colors.text }]}>
              {goal.motivation}
            </Text>
          </View>
        )}

        {/* Progreso independiente */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Progreso general
              </Text>
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                {goal.progress_mode === 'milestones'
                  ? 'Calculado según tus hitos completados'
                  : 'Avance manual independiente de tus hábitos'}
              </Text>
            </View>
            <Text style={[styles.progressBig, { color: statusColor }]}>
              {progress}%
            </Text>
          </View>

          <View
            style={[styles.progressTrack, { backgroundColor: colors.surfaceSecondary }]}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%`, backgroundColor: statusColor },
              ]}
            />
          </View>

          {goal.progress_mode === 'manual' && (
            <>
              <View style={styles.quickStepsRow}>
                {[-10, -5, 5, 10].map(delta => (
                  <Pressable
                    key={delta}
                    onPress={() => handleQuickStep(delta)}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text style={[styles.stepBtnText, { color: colors.text }]}>
                      {delta > 0 ? `+${delta}%` : `${delta}%`}
                    </Text>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => setShowProgressForm(!showProgressForm)}
                  style={[styles.stepBtn, { backgroundColor: colors.goal }]}
                >
                  <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>
                    Registrar
                  </Text>
                </Pressable>
              </View>

              {showProgressForm && (
                <View
                  style={[
                    styles.inlineForm,
                    { backgroundColor: colors.background, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.dateRow}>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          width: 82,
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text,
                          textAlign: 'center',
                        },
                      ]}
                      keyboardType="numeric"
                      value={progressDraft}
                      onChangeText={setProgressDraft}
                      placeholder="%"
                      placeholderTextColor={colors.textSecondary}
                    />
                    <TextInput
                      style={[
                        styles.input,
                        {
                          flex: 1,
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text,
                        },
                      ]}
                      value={progressNote}
                      onChangeText={setProgressNote}
                      placeholder="¿Qué avanzaste hoy?"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                  <Pressable
                    onPress={handleSaveProgress}
                    style={[styles.primarySmallBtn, { backgroundColor: colors.goal }]}
                  >
                    <Text style={styles.primarySmallBtnText}>Guardar avance</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}

          {progressLogs.length > 0 && (
            <View style={styles.logsSection}>
              <Text style={[styles.subHeading, { color: colors.textSecondary }]}>
                Avances recientes
              </Text>
              {progressLogs.slice(0, 4).map(log => (
                <View key={log.id} style={styles.logItem}>
                  <View style={[styles.logDot, { backgroundColor: colors.goal }]} />
                  <Text style={[styles.logText, { color: colors.text }]} numberOfLines={2}>
                    <Text style={{ fontWeight: '700' }}>{log.progress_value}%</Text>
                    {log.note ? ` · ${log.note}` : ''}
                  </Text>
                  <Text style={[styles.logDate, { color: colors.textSecondary }]}>
                    {formatShortDate(log.log_date)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Hitos o etapas */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Hitos ({goal.completed_milestones}/{goal.total_milestones})
              </Text>
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                Etapas concretas para avanzar con claridad
              </Text>
            </View>

            <Pressable
              onPress={() => setShowMilestoneForm(!showMilestoneForm)}
              style={[styles.addPill, { backgroundColor: colors.goalLight }]}
            >
              <Ionicons
                name={showMilestoneForm ? 'close' : 'add'}
                size={16}
                color={colors.goal}
              />
              <Text style={[styles.addPillText, { color: colors.goal }]}>
                {showMilestoneForm ? 'Cerrar' : 'Hito'}
              </Text>
            </Pressable>
          </View>

          {showMilestoneForm && (
            <View
              style={[
                styles.inlineForm,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="Ej. Completar módulo 1"
                placeholderTextColor={colors.textSecondary}
                value={newMilestoneTitle}
                onChangeText={setNewMilestoneTitle}
              />
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="Fecha opcional (AAAA-MM-DD)"
                placeholderTextColor={colors.textSecondary}
                value={newMilestoneDate}
                onChangeText={setNewMilestoneDate}
              />
              <Pressable
                onPress={handleAddMilestone}
                style={[styles.primarySmallBtn, { backgroundColor: colors.goal }]}
              >
                <Text style={styles.primarySmallBtnText}>Agregar hito</Text>
              </Pressable>
            </View>
          )}

          {milestones.length === 0 ? (
            <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
              Aún no has definido hitos. Dividir esta meta en pasos pequeños facilita sostener el impulso.
            </Text>
          ) : (
            <View style={styles.milestonesList}>
              {milestones.map(m => {
                const done = m.completed === 1;
                return (
                  <View
                    key={m.id}
                    style={[
                      styles.milestoneRow,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <Pressable
                      onPress={() => handleToggleMilestone(m.id)}
                      style={[
                        styles.checkCircle,
                        {
                          borderColor: done ? colors.success : colors.border,
                          backgroundColor: done ? colors.success : 'transparent',
                        },
                      ]}
                    >
                      {done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                    </Pressable>

                    <View style={styles.milestoneTextWrap}>
                      <Text
                        style={[
                          styles.milestoneTitle,
                          {
                            color: done ? colors.textSecondary : colors.text,
                            textDecorationLine: done ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {m.title}
                      </Text>
                      {!!m.target_date && (
                        <Text style={[styles.caption, { color: colors.textSecondary }]}>
                          Objetivo: {formatShortDate(m.target_date, true)}
                        </Text>
                      )}
                    </View>

                    <Pressable onPress={() => handleDeleteMilestone(m)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={16} color={colors.textSecondary} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Hábitos relacionados */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Hábitos relacionados ({linkedHabits.length})
              </Text>
              <Text style={[styles.caption, { color: colors.textSecondary }]}>
                Vincula hábitos desde el módulo Hábitos para apoyar esta meta
              </Text>
            </View>
          </View>

          {linkedHabits.length === 0 ? (
            <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
              No hay hábitos vinculados aún. Puedes relacionarlos al crear o editar un hábito.
            </Text>
          ) : (
            <View style={styles.milestonesList}>
              {linkedHabits.map(habit => {
                const done = habit.completed === 1;
                return (
                  <Pressable
                    key={habit.id}
                    onPress={() => handleToggleLinkedHabit(habit)}
                    style={[
                      styles.milestoneRow,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.checkCircle,
                        {
                          borderColor: done ? colors.success : colors.border,
                          backgroundColor: done ? colors.success : 'transparent',
                        },
                      ]}
                    >
                      {done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                    </View>
                    <View style={styles.milestoneTextWrap}>
                      <Text style={[styles.milestoneTitle, { color: colors.text }]}>
                        {habit.title}
                      </Text>
                      <Text style={[styles.caption, { color: colors.textSecondary }]}>
                        {habit.frequency} · 🔥 {habit.streak}
                        {done && habit.today_completion_mode === 'minimum'
                          ? ' · Versión mínima hoy'
                          : ''}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Notas personales */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Notas personales
            </Text>
            <Pressable
              onPress={handleSaveNotes}
              style={[
                styles.addPill,
                {
                  backgroundColor: notesSavedFeedback
                    ? colors.successLight
                    : colors.goalLight,
                },
              ]}
            >
              <Ionicons
                name={notesSavedFeedback ? 'checkmark' : 'save-outline'}
                size={15}
                color={notesSavedFeedback ? colors.success : colors.goal}
              />
              <Text
                style={[
                  styles.addPillText,
                  { color: notesSavedFeedback ? colors.success : colors.goal },
                ]}
              >
                {notesSavedFeedback ? 'Guardado' : 'Guardar'}
              </Text>
            </Pressable>
          </View>

          <TextInput
            style={[
              styles.notesInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            multiline
            placeholder="Escribe reflexiones, decisiones, obstáculos o ideas sobre esta meta..."
            placeholderTextColor={colors.textSecondary}
            value={notesDraft}
            onChangeText={setNotesDraft}
          />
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
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  areaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  areaBadgeText: { fontSize: 11, fontWeight: '700' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', lineHeight: 28 },
  bodyText: { fontSize: 13, lineHeight: 20 },
  infoGrid: { flexDirection: 'row', gap: 8, marginTop: 2 },
  infoBox: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    gap: 3,
  },
  infoLabel: { fontSize: 10, fontWeight: '600' },
  infoValue: { fontSize: 12, fontWeight: '700' },
  motivationCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  sectionInline: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  motivationTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 0.3 },
  motivationText: { fontSize: 14, lineHeight: 21, fontStyle: 'italic' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  caption: { fontSize: 11, marginTop: 2 },
  progressBig: { fontSize: 24, fontWeight: '800' },
  progressTrack: {
    height: 9,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 8 },
  quickStepsRow: { flexDirection: 'row', gap: 7, marginTop: 2 },
  stepBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  stepBtnText: { fontSize: 11, fontWeight: '700' },
  inlineForm: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    gap: 8,
  },
  dateRow: { flexDirection: 'row', gap: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  primarySmallBtn: {
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  primarySmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  logsSection: { gap: 7, paddingTop: 4 },
  subHeading: { fontSize: 11, fontWeight: '700' },
  logItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logDot: { width: 6, height: 6, borderRadius: 3 },
  logText: { flex: 1, fontSize: 12 },
  logDate: { fontSize: 11 },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addPillText: { fontSize: 12, fontWeight: '700' },
  emptyHint: { fontSize: 12, lineHeight: 18 },
  milestonesList: { gap: 8 },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneTextWrap: { flex: 1 },
  milestoneTitle: { fontSize: 13, fontWeight: '600' },
  notesInput: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    lineHeight: 19,
    textAlignVertical: 'top',
  },
});

