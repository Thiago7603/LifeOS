// app/(tabs)/goals.js
// Módulo de Metas Personales de LifeOS (Corto, Mediano y Largo plazo + 8 áreas de vida).

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../src/styles/ThemeContext';
import { useGoals } from '../../src/features/goals/hooks/useGoals';
import {
  GOAL_TIMEFRAME_OPTIONS,
  LIFE_AREAS,
} from '../../src/features/goals/constants/goalConstants';
import GoalCard from '../../src/features/goals/components/GoalCard';
import GoalFormModal from '../../src/features/goals/components/GoalFormModal';
import GoalDetailView from '../../src/features/goals/components/GoalDetailView';

export default function GoalsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const {
    goals,
    statistics,
    loading,
    refresh,
    addGoal,
    editGoal,
    removeGoal,
    recordProgress,
    saveNotes,
    addMilestone,
    toggleGoalMilestone,
    removeMilestone,
  } = useGoals();

  const [timeframeFilter, setTimeframeFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [selectedGoalId, setSelectedGoalId] = useState(null);

  const selectedGoal = useMemo(
    () => goals.find(g => g.id === selectedGoalId) || null,
    [goals, selectedGoalId]
  );

  const filteredGoals = useMemo(() => {
    return goals.filter(goal => {
      const matchTime =
        timeframeFilter === 'all' || goal.timeframe === timeframeFilter;
      const matchArea = areaFilter === 'all' || goal.life_area === areaFilter;
      return matchTime && matchArea;
    });
  }, [goals, timeframeFilter, areaFilter]);

  const openCreate = useCallback(() => {
    setEditingGoal(null);
    setModalVisible(true);
  }, []);

  const openEdit = useCallback((goal) => {
    setEditingGoal(goal);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(
    async (payload) => {
      if (editingGoal) {
        editGoal(editingGoal.id, payload);
      } else {
        addGoal(payload);
      }
      setEditingGoal(null);
    },
    [editingGoal, addGoal, editGoal]
  );

  const handleDelete = useCallback(
    (goal) => {
      Alert.alert(
        'Eliminar meta',
        `¿Seguro que deseas eliminar "${goal.title}"? Los hábitos vinculados no se borrarán.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: () => {
              removeGoal(goal.id);
              if (selectedGoalId === goal.id) {
                setSelectedGoalId(null);
              }
            },
          },
        ]
      );
    },
    [removeGoal, selectedGoalId]
  );

  if (selectedGoal) {
    return (
      <>
        <GoalDetailView
          goal={selectedGoal}
          onBack={() => setSelectedGoalId(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
          onRecordProgress={recordProgress}
          onSaveNotes={saveNotes}
          onAddMilestone={addMilestone}
          onToggleMilestone={toggleGoalMilestone}
          onDeleteMilestone={removeMilestone}
          onRefresh={refresh}
        />
        <GoalFormModal
          visible={modalVisible}
          editingGoal={editingGoal}
          onClose={() => {
            setModalVisible(false);
            setEditingGoal(null);
          }}
          onSave={handleSave}
        />
      </>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 18),
            paddingBottom: Math.max(insets.bottom, 34),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabecera */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>Mis metas</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Define hacia dónde vas y por qué importa.
            </Text>
          </View>

          <Pressable
            onPress={openCreate}
            style={[styles.newBtn, { backgroundColor: colors.goal }]}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.newBtnText}>Nueva</Text>
          </Pressable>
        </View>

        {/* Resumen compacto */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.summaryCol}>
            <Text style={[styles.summaryNum, { color: colors.goal }]}>
              {statistics.active}
            </Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>
              Activas
            </Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryCol}>
            <Text style={[styles.summaryNum, { color: colors.primary }]}>
              {statistics.averageProgress}%
            </Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>
              Avance medio
            </Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryCol}>
            <Text style={[styles.summaryNum, { color: colors.success }]}>
              {statistics.completedMilestones}/{statistics.totalMilestones}
            </Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>
              Hitos
            </Text>
          </View>
        </View>

        {/* Filtro por plazo */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <Pressable
            onPress={() => setTimeframeFilter('all')}
            style={[
              styles.chip,
              {
                backgroundColor:
                  timeframeFilter === 'all' ? colors.goal : colors.surface,
                borderColor:
                  timeframeFilter === 'all' ? colors.goal : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    timeframeFilter === 'all' ? '#FFFFFF' : colors.textSecondary,
                },
              ]}
            >
              Todos los plazos
            </Text>
          </Pressable>

          {GOAL_TIMEFRAME_OPTIONS.map(opt => {
            const active = timeframeFilter === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setTimeframeFilter(opt.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.goal : colors.surface,
                    borderColor: active ? colors.goal : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {opt.label} ({statistics.byTimeframe[opt.value] || 0})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Filtro por área de vida */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          <Pressable
            onPress={() => setAreaFilter('all')}
            style={[
              styles.areaChip,
              {
                backgroundColor:
                  areaFilter === 'all' ? colors.goalLight : colors.surface,
                borderColor:
                  areaFilter === 'all' ? colors.goal : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.areaChipText,
                {
                  color: areaFilter === 'all' ? colors.goal : colors.textSecondary,
                },
              ]}
            >
              Todas las áreas
            </Text>
          </Pressable>

          {LIFE_AREAS.map(area => {
            const active = areaFilter === area.value;
            return (
              <Pressable
                key={area.value}
                onPress={() => setAreaFilter(area.value)}
                style={[
                  styles.areaChip,
                  {
                    backgroundColor: active ? colors.goalLight : colors.surface,
                    borderColor: active ? colors.goal : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={area.icon}
                  size={13}
                  color={active ? colors.goal : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.areaChipText,
                    { color: active ? colors.goal : colors.textSecondary },
                  ]}
                >
                  {area.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Listado de metas */}
        {loading && goals.length === 0 ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.goal} />
          </View>
        ) : filteredGoals.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.emptyIcon, { backgroundColor: colors.goalLight }]}>
              <Ionicons name="flag-outline" size={30} color={colors.goal} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {goals.length === 0
                ? 'Aún no has creado metas'
                : 'Sin metas en este filtro'}
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
              {goals.length === 0
                ? 'Empieza respondiendo: ¿qué cambio importante quieres lograr en los próximos meses?'
                : 'Prueba cambiar el plazo o el área de vida seleccionada.'}
            </Text>
            {goals.length === 0 && (
              <Pressable
                onPress={openCreate}
                style={[styles.emptyBtn, { backgroundColor: colors.goal }]}
              >
                <Text style={styles.emptyBtnText}>Crear mi primera meta</Text>
              </Pressable>
            )}
          </View>
        ) : (
          filteredGoals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onPress={() => setSelectedGoalId(goal.id)}
              onEdit={openEdit}
            />
          ))
        )}
      </ScrollView>

      <GoalFormModal
        visible={modalVisible}
        editingGoal={editingGoal}
        onClose={() => {
          setModalVisible(false);
          setEditingGoal(null);
        }}
        onSave={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, gap: 14 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: { fontSize: 27, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 13,
  },
  newBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
  },
  summaryCol: { flex: 1, alignItems: 'center', gap: 2 },
  summaryNum: { fontSize: 19, fontWeight: '800' },
  summaryLbl: { fontSize: 11, fontWeight: '600' },
  vDivider: { width: 1, height: 28 },
  chipsRow: { gap: 8, paddingRight: 6 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  areaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  areaChipText: { fontSize: 11.5, fontWeight: '600' },
  centerBox: { paddingVertical: 40, alignItems: 'center' },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800' },
  emptyDesc: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  emptyBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});

