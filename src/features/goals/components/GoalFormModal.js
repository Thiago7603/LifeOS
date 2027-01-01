// src/features/goals/components/GoalFormModal.js

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../styles/ThemeContext';
import { getLocalDate, isValidDateString } from '../../../utils/dateUtils';
import {
  LIFE_AREAS,
  GOAL_TIMEFRAME_OPTIONS,
  GOAL_PRIORITY_OPTIONS,
  GOAL_STATUS_OPTIONS,
  PROGRESS_MODE_OPTIONS,
} from '../constants/goalConstants';

export default function GoalFormModal({
  visible,
  editingGoal,
  onClose,
  onSave,
}) {
  const { colors } = useTheme();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lifeArea, setLifeArea] = useState('personal_growth');
  const [timeframe, setTimeframe] = useState('medium');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('active');
  const [startDate, setStartDate] = useState(getLocalDate());
  const [targetDate, setTargetDate] = useState('');
  const [motivation, setMotivation] = useState('');
  const [progressMode, setProgressMode] = useState('manual');
  const [progress, setProgress] = useState('0');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editingGoal) {
      setTitle(editingGoal.title || '');
      setDescription(editingGoal.description || '');
      setLifeArea(editingGoal.life_area || 'personal_growth');
      setTimeframe(editingGoal.timeframe || 'medium');
      setPriority(editingGoal.priority || 'medium');
      setStatus(editingGoal.status || 'active');
      setStartDate(editingGoal.start_date || getLocalDate());
      setTargetDate(editingGoal.target_date || '');
      setMotivation(editingGoal.motivation || '');
      setProgressMode(editingGoal.progress_mode || 'manual');
      setProgress(String(editingGoal.manual_progress ?? editingGoal.progress ?? 0));
      setNotes(editingGoal.notes || '');
    } else {
      setTitle('');
      setDescription('');
      setLifeArea('personal_growth');
      setTimeframe('medium');
      setPriority('medium');
      setStatus('active');
      setStartDate(getLocalDate());
      setTargetDate('');
      setMotivation('');
      setProgressMode('manual');
      setProgress('0');
      setNotes('');
    }
  }, [visible, editingGoal]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Campo requerido', 'Escribe un nombre claro para tu meta.');
      return;
    }

    const cleanStart = startDate.trim();
    const cleanTarget = targetDate.trim();

    if (cleanStart && !isValidDateString(cleanStart)) {
      Alert.alert('Fecha inválida', 'Usa el formato AAAA-MM-DD para la fecha de inicio.');
      return;
    }

    if (cleanTarget && !isValidDateString(cleanTarget)) {
      Alert.alert('Fecha inválida', 'Usa el formato AAAA-MM-DD para la fecha objetivo.');
      return;
    }

    if (cleanStart && cleanTarget && cleanStart > cleanTarget) {
      Alert.alert(
        'Fechas inconsistentes',
        'La fecha de inicio debe ser anterior o igual a la fecha objetivo.'
      );
      return;
    }

    const numericProgress = Math.max(0, Math.min(100, Number(progress) || 0));

    try {
      setSaving(true);
      await onSave({
        title: title.trim(),
        description: description.trim(),
        life_area: lifeArea,
        timeframe,
        priority,
        status,
        start_date: cleanStart || getLocalDate(),
        target_date: cleanTarget || null,
        motivation: motivation.trim(),
        progress_mode: progressMode,
        progress: numericProgress,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      Alert.alert('No se pudo guardar', err?.message || 'Error al guardar la meta.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.overlay, { backgroundColor: colors.overlay }]}
      >
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingGoal ? 'Editar meta' : 'Nueva meta'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Nombre */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              ¿Qué quieres conseguir? *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Ej. Alcanzar nivel B2 de inglés"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
            />

            {/* Descripción */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Descripción (opcional)
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.multiline,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Define qué significa lograr esta meta con claridad."
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
            />

            {/* Motivación */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Motivación: ¿Por qué es importante para ti?
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.multiline,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Recuérdate la razón profunda detrás de este objetivo..."
              placeholderTextColor={colors.textSecondary}
              value={motivation}
              onChangeText={setMotivation}
              multiline
            />

            {/* Área de vida */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Área de vida
            </Text>
            <View style={styles.wrapRow}>
              {LIFE_AREAS.map(area => {
                const selected = lifeArea === area.value;
                return (
                  <Pressable
                    key={area.value}
                    onPress={() => setLifeArea(area.value)}
                    style={[
                      styles.areaChip,
                      {
                        backgroundColor: selected
                          ? colors.goalLight
                          : colors.surfaceSecondary,
                        borderColor: selected ? colors.goal : 'transparent',
                      },
                    ]}
                  >
                    <Ionicons
                      name={area.icon}
                      size={14}
                      color={selected ? colors.goal : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected ? colors.goal : colors.text,
                          fontWeight: selected ? '700' : '500',
                        },
                      ]}
                    >
                      {area.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Plazo */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Plazo
            </Text>
            <View style={styles.rowGap}>
              {GOAL_TIMEFRAME_OPTIONS.map(opt => {
                const selected = timeframe === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setTimeframe(opt.value)}
                    style={[
                      styles.timeframeCard,
                      {
                        backgroundColor: selected
                          ? colors.goal
                          : colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeframeLabel,
                        { color: selected ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {opt.label.replace(' plazo', '')}
                    </Text>
                    <Text
                      style={[
                        styles.timeframeHint,
                        { color: selected ? '#F3EEFF' : colors.textSecondary },
                      ]}
                    >
                      {opt.hint}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Prioridad */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Prioridad
            </Text>
            <View style={styles.rowGap}>
              {GOAL_PRIORITY_OPTIONS.map(opt => {
                const selected = priority === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setPriority(opt.value)}
                    style={[
                      styles.smallChip,
                      {
                        backgroundColor: selected
                          ? colors.goal
                          : colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected ? '#FFFFFF' : colors.text,
                          fontWeight: selected ? '700' : '500',
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Estado (si está editando) */}
            {editingGoal && (
              <>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Estado
                </Text>
                <View style={styles.rowGap}>
                  {GOAL_STATUS_OPTIONS.map(opt => {
                    const selected = status === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setStatus(opt.value)}
                        style={[
                          styles.smallChip,
                          {
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            {
                              color: selected ? '#FFFFFF' : colors.text,
                              fontWeight: selected ? '700' : '500',
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            {/* Fechas */}
            <View style={styles.dateRow}>
              <View style={styles.dateCol}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Fecha de inicio
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  value={startDate}
                  onChangeText={setStartDate}
                />
              </View>

              <View style={styles.dateCol}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Fecha objetivo
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  placeholder="AAAA-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  value={targetDate}
                  onChangeText={setTargetDate}
                />
              </View>
            </View>

            {/* Modo de progreso */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Seguimiento del progreso
            </Text>
            <View style={styles.rowGap}>
              {PROGRESS_MODE_OPTIONS.map(opt => {
                const selected = progressMode === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setProgressMode(opt.value)}
                    style={[
                      styles.modeCard,
                      {
                        backgroundColor: selected
                          ? colors.goalLight
                          : colors.surfaceSecondary,
                        borderColor: selected ? colors.goal : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.modeTitle,
                        { color: selected ? colors.goal : colors.text },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      style={[
                        styles.modeDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {opt.description}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {progressMode === 'manual' && (
              <View style={styles.progressInputRow}>
                <Text style={[styles.label, { color: colors.textSecondary, marginBottom: 0 }]}>
                  Progreso actual (%)
                </Text>
                <TextInput
                  style={[
                    styles.percentInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                    },
                  ]}
                  keyboardType="numeric"
                  value={progress}
                  onChangeText={setProgress}
                  maxLength={3}
                />
              </View>
            )}

            {/* Notas personales */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Notas personales (opcional)
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.multiline,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Ideas, recursos, obstáculos previstos o aprendizajes..."
              placeholderTextColor={colors.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
            />

            {/* Botones */}
            <View style={styles.buttons}>
              <Pressable
                onPress={onClose}
                style={[
                  styles.cancelBtn,
                  { backgroundColor: colors.surfaceSecondary },
                ]}
              >
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSubmit}
                disabled={saving}
                style={[
                  styles.saveBtn,
                  { backgroundColor: colors.goal, opacity: saving ? 0.6 : 1 },
                ]}
              >
                <Text style={styles.saveText}>
                  {editingGoal ? 'Guardar cambios' : 'Crear meta'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxHeight: '92%',
    borderRadius: 22,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  areaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 8,
  },
  timeframeCard: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  timeframeLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  timeframeHint: {
    fontSize: 10,
    marginTop: 2,
  },
  smallChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  chipText: {
    fontSize: 11,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateCol: {
    flex: 1,
  },
  modeCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    gap: 3,
  },
  modeTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  modeDesc: {
    fontSize: 10,
    lineHeight: 14,
  },
  progressInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  percentInput: {
    width: 72,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
  },
  buttons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontWeight: '700',
    fontSize: 14,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

