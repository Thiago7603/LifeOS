// app/(tabs)/profile.js
// Perfil evolutivo de LifeOS: conserva intacto el diseño y el selector de
// Apariencia (Claro / Oscuro / Sistema) y añade estadísticas personales,
// preferencias del acompañante IA, memoria personal, notificaciones y privacidad.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Alert,
  Switch,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ScreenContainer from '../../src/components/common/ScreenContainer';
import { useTheme } from '../../src/styles/ThemeContext';
import { useProfile } from '../../src/features/profile/hooks/useProfile';
import { REMINDER_TIME_OPTIONS } from '../../src/features/habits/constants/habitConstants';

const MOTIVATION_STYLES = [
  { value: 'both', label: 'Ambos (Crecimiento + Fe)' },
  { value: 'personal_growth', label: 'Desarrollo personal' },
  { value: 'faith', label: 'Fe y espiritualidad' },
];

export default function ProfileScreen() {
  const { colors, themeMode, changeTheme } = useTheme();
  const { profile, stats, saveProfile, wipeMemories, wipeConversations } = useProfile();

  const [editingInfo, setEditingInfo] = useState(false);
  const [nameDraft, setNameDraft] = useState('Usuario LifeOS');
  const [focusDraft, setFocusDraft] = useState('');

  useEffect(() => {
    if (profile) {
      setNameDraft(profile.display_name || 'Usuario LifeOS');
      setFocusDraft(profile.daily_focus_note || '');
    }
  }, [profile]);

  const options = [
    { value: 'light', label: 'Claro', icon: 'sunny-outline' },
    { value: 'dark', label: 'Oscuro', icon: 'moon-outline' },
    { value: 'system', label: 'Sistema', icon: 'phone-portrait-outline' },
  ];

  const handleSaveIdentity = () => {
    saveProfile({
      display_name: nameDraft.trim() || 'Usuario LifeOS',
      daily_focus_note: focusDraft.trim(),
    });
    setEditingInfo(false);
  };

  const handleWipeMemories = () => {
    Alert.alert(
      'Borrar memoria personal',
      'Se eliminarán todos los recuerdos guardados para el acompañante IA. Tus metas y hábitos no se verán afectados.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar memoria',
          style: 'destructive',
          onPress: wipeMemories,
        },
      ]
    );
  };

  const handleWipeConversations = () => {
    Alert.alert(
      'Borrar historial de IA',
      'Se eliminarán todas las conversaciones anteriores del acompañante IA.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar historial',
          style: 'destructive',
          onPress: wipeConversations,
        },
      ]
    );
  };

  const memoryEnabled = Number(profile?.ai_memory_enabled ?? 1) === 1;
  const faithEnabled = Number(profile?.ai_faith_reflections ?? 1) === 1;
  const notificationsEnabled = Number(profile?.notifications_enabled ?? 1) === 1;
  const weeklyReviewEnabled = Number(profile?.weekly_review_enabled ?? 1) === 1;
  const motivationStyle = profile?.ai_motivation_style || 'both';
  const reminderTime = profile?.daily_reminder_time || '08:00';

  return (
    <ScreenContainer>
      <Text style={[styles.title, { color: colors.text }]}>
        Mi perfil
      </Text>

      <Text style={[styles.topSubtitle, { color: colors.textSecondary }]}>
        Personaliza tu experiencia en LifeOS.
      </Text>

      {/* Tarjeta de perfil (editable) */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="person" size={32} color={colors.primary} />
        </View>

        {editingInfo ? (
          <View style={styles.editForm}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Tu nombre"
              placeholderTextColor={colors.textSecondary}
              value={nameDraft}
              onChangeText={setNameDraft}
            />
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Prioridad personal de hoy (opcional)"
              placeholderTextColor={colors.textSecondary}
              value={focusDraft}
              onChangeText={setFocusDraft}
            />
            <View style={styles.editButtons}>
              <Pressable
                onPress={() => setEditingInfo(false)}
                style={[styles.smallBtn, { backgroundColor: colors.surfaceSecondary }]}
              >
                <Text style={[styles.smallBtnText, { color: colors.textSecondary }]}>
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSaveIdentity}
                style={[styles.smallBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.smallBtnText, { color: '#FFFFFF' }]}>
                  Guardar
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <Text style={[styles.name, { color: colors.text }]}>
              {profile?.display_name || 'Usuario LifeOS'}
            </Text>

            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {profile?.daily_focus_note
                ? `Enfoque: ${profile.daily_focus_note}`
                : 'Tu espacio de crecimiento personal'}
            </Text>

            <Pressable
              onPress={() => setEditingInfo(true)}
              style={[styles.editPill, { backgroundColor: colors.primaryLight }]}
            >
              <Ionicons name="create-outline" size={14} color={colors.primary} />
              <Text style={[styles.editPillText, { color: colors.primary }]}>
                Editar perfil y enfoque
              </Text>
            </Pressable>
          </>
        )}
      </View>

      {/* Estadísticas personales */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Estadísticas personales
      </Text>

      <View
        style={[
          styles.statsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.goal }]}>
            {stats.activeGoals}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Metas activas
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.success }]}>
            {stats.completionsLast30}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Hábitos (30d)
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>
            {stats.completedMilestones}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Hitos logrados
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.ai }]}>
            {stats.reflectionsCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Reflexiones
          </Text>
        </View>
      </View>

      {/* Apariencia (CONSERVADO SIN MODIFICAR SU COMPORTAMIENTO) */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Apariencia
      </Text>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.label, { color: colors.text }]}>
          Tema de la aplicación
        </Text>

        {options.map((option) => {
          const selected = themeMode === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => changeTheme(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: selected
                    ? colors.primaryLight
                    : colors.surface,
                },
              ]}
            >
              <Ionicons
                name={option.icon}
                size={21}
                color={selected ? colors.primary : colors.textSecondary}
              />

              <Text
                style={[
                  styles.optionText,
                  { color: colors.text },
                ]}
              >
                {option.label}
              </Text>

              {selected && (
                <Ionicons
                  name="checkmark-circle"
                  size={21}
                  color={colors.primary}
                  style={{ marginLeft: 'auto' }}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Preferencias del Acompañante IA */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Acompañante IA
      </Text>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.personalityBanner}>
          <Ionicons name="sparkles-outline" size={18} color={colors.ai} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.text, marginBottom: 1 }]}>
              Personalidad: Equilibrada (Balanced)
            </Text>
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              Cercana, honesta y directa. Cuestiona excusas sin generar dependencia.
            </Text>
          </View>
        </View>

        <Text style={[styles.label, { color: colors.text, marginTop: 6 }]}>
          Enfoque de motivación
        </Text>

        {MOTIVATION_STYLES.map(opt => {
          const selected = motivationStyle === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() =>
                saveProfile({
                  ai_motivation_style: opt.value,
                  ai_faith_reflections: opt.value === 'personal_growth' ? 0 : 1,
                })
              }
              style={[
                styles.option,
                {
                  backgroundColor: selected ? colors.aiLight : colors.surface,
                },
              ]}
            >
              <Ionicons
                name={opt.value === 'faith' ? 'sunny-outline' : opt.value === 'both' ? 'compass-outline' : 'trending-up-outline'}
                size={19}
                color={selected ? colors.ai : colors.textSecondary}
              />
              <Text style={[styles.optionText, { color: colors.text }]}>
                {opt.label}
              </Text>
              {selected && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.ai}
                  style={{ marginLeft: 'auto' }}
                />
              )}
            </Pressable>
          );
        })}

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionText, { color: colors.text }]}>
              Reflexiones bíblicas
            </Text>
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              Incluir versículos y preguntas de aplicación diaria.
            </Text>
          </View>
          <Switch
            value={faithEnabled}
            onValueChange={(val) =>
              saveProfile({
                ai_faith_reflections: val ? 1 : 0,
                ai_motivation_style: val ? 'both' : 'personal_growth',
              })
            }
            trackColor={{ false: colors.surfaceSecondary, true: colors.ai }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Memoria personal y privacidad */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Memoria y privacidad
      </Text>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRowNoBorder}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionText, { color: colors.text }]}>
              Memoria personal ({stats.memoriesCount})
            </Text>
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              Permite que la IA considere tus metas, hábitos, reflexiones y dificultades.
            </Text>
          </View>
          <Switch
            value={memoryEnabled}
            onValueChange={(val) => saveProfile({ ai_memory_enabled: val ? 1 : 0 })}
            trackColor={{ false: colors.surfaceSecondary, true: colors.ai }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.privacyNote, { backgroundColor: colors.background }]}>
          <Ionicons name="shield-checkmark-outline" size={16} color={colors.success} />
          <Text style={[styles.helperText, { color: colors.textSecondary, flex: 1 }]}>
            Tus datos viven únicamente en la base de datos SQLite local de tu dispositivo. No se envían a servidores externos.
          </Text>
        </View>

        <View style={styles.dangerActionsRow}>
          <Pressable
            onPress={handleWipeMemories}
            style={[styles.dangerBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.dangerBtnText, { color: colors.danger }]}>
              Limpiar memoria
            </Text>
          </Pressable>

          <Pressable
            onPress={handleWipeConversations}
            style={[styles.dangerBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.dangerBtnText, { color: colors.danger }]}>
              Limpiar chats
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Notificaciones */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Notificaciones
      </Text>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchRowNoBorder}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionText, { color: colors.text }]}>
              Recordatorios diarios
            </Text>
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              Preferencia local de aviso para tus hábitos.
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={(val) => saveProfile({ notifications_enabled: val ? 1 : 0 })}
            trackColor={{ false: colors.surfaceSecondary, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {notificationsEnabled && (
          <View style={styles.timeChipsWrap}>
            {REMINDER_TIME_OPTIONS.slice(0, 5).map(t => {
              const selected = reminderTime === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => saveProfile({ daily_reminder_time: t })}
                  style={[
                    styles.timeChip,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: selected ? '#FFFFFF' : colors.text,
                    }}
                  >
                    {t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionText, { color: colors.text }]}>
              Revisión semanal
            </Text>
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              Recordarte revisar metas y constancia cada domingo.
            </Text>
          </View>
          <Switch
            value={weeklyReviewEnabled}
            onValueChange={(val) => saveProfile({ weekly_review_enabled: val ? 1 : 0 })}
            trackColor={{ false: colors.surfaceSecondary, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Aplicación */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Aplicación
      </Text>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.infoRow}>
          <Ionicons name="layers-outline" size={21} color={colors.primary} />
          <Text style={[styles.optionText, { color: colors.text }]}>
            LifeOS
          </Text>
          <Text style={[styles.version, { color: colors.textSecondary }]}>
            v1.0.0 · Local
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 27,
    fontWeight: '800',
    marginTop: 10,
  },
  topSubtitle: {
    fontSize: 13,
    marginTop: 5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 5,
    textAlign: 'center',
  },
  profileCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 20,
    marginBottom: 24,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
  },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 12,
  },
  editPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  editForm: {
    width: '100%',
    gap: 9,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  smallBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  smallBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  settingsCard: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 22,
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  helperText: {
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 2,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  personalityBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: 2,
  },
  switchRowNoBorder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: 11,
  },
  dangerActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dangerBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 11,
    paddingVertical: 9,
    alignItems: 'center',
  },
  dangerBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  timeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 2,
  },
  timeChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  version: {
    marginLeft: 'auto',
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
