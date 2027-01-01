// src/features/ai/components/MemoryPanelModal.js

import React, { useState } from 'react';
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
import { AI_MEMORY_CATEGORIES } from '../constants/aiConstants';
import { formatShortDate } from '../../../utils/dateUtils';

export default function MemoryPanelModal({
  visible,
  memories = [],
  memoryEnabled = true,
  onClose,
  onAddMemory,
  onDeleteMemory,
}) {
  const { colors } = useTheme();
  const [category, setCategory] = useState('reflection');
  const [content, setContent] = useState('');

  const handleAdd = () => {
    if (!content.trim()) return;
    try {
      onAddMemory?.(category, content.trim());
      setContent('');
    } catch (err) {
      Alert.alert('Error', err?.message || 'No se pudo guardar en memoria.');
    }
  };

  const confirmDelete = (item) => {
    Alert.alert(
      'Eliminar recuerdo',
      '¿Deseas quitar este elemento de la memoria personal de LifeOS?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => onDeleteMemory?.(item.id),
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.overlay, { backgroundColor: colors.overlay }]}
      >
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.text }]}>
                Memoria personal
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {memoryEnabled
                  ? 'Activa · Todo se guarda localmente en tu dispositivo'
                  : 'Pausada desde tu Perfil'}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          {/* Añadir nuevo recuerdo */}
          <View
            style={[
              styles.addBox,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catRow}
            >
              {AI_MEMORY_CATEGORIES.map(cat => {
                const selected = category === cat.value;
                return (
                  <Pressable
                    key={cat.value}
                    onPress={() => setCategory(cat.value)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: selected
                          ? colors.ai
                          : colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catText,
                        { color: selected ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.inputRow}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="Ej. Me cuesta concentrarme después de las 17:00"
                placeholderTextColor={colors.textSecondary}
                value={content}
                onChangeText={setContent}
              />
              <Pressable
                onPress={handleAdd}
                style={[styles.addBtn, { backgroundColor: colors.ai }]}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Listado */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {memories.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Aquí se guardarán tus preferencias, dificultades, aprendizajes y decisiones importantes para que el acompañante tenga contexto real.
              </Text>
            ) : (
              memories.map(item => {
                const catMeta = AI_MEMORY_CATEGORIES.find(c => c.value === item.category) || {
                  label: item.category,
                  icon: 'bookmark-outline',
                };
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.memoryCard,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.memHeader}>
                      <View style={styles.memCat}>
                        <Ionicons name={catMeta.icon} size={13} color={colors.ai} />
                        <Text style={[styles.memCatText, { color: colors.ai }]}>
                          {catMeta.label}
                        </Text>
                      </View>
                      <Text style={[styles.memDate, { color: colors.textSecondary }]}>
                        {formatShortDate(item.created_at)}
                      </Text>
                      <Pressable onPress={() => confirmDelete(item)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={15} color={colors.danger} />
                      </Pressable>
                    </View>

                    <Text style={[styles.memBody, { color: colors.text }]}>
                      {item.content}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 11, marginTop: 2 },
  addBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 9,
  },
  catRow: { gap: 6 },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  catText: { fontSize: 11, fontWeight: '700' },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { gap: 9, paddingBottom: 16 },
  emptyText: {
    fontSize: 12.5,
    lineHeight: 19,
    textAlign: 'center',
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  memoryCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  memHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memCat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  memCatText: { fontSize: 11, fontWeight: '700' },
  memDate: { fontSize: 11 },
  memBody: { fontSize: 13, lineHeight: 19 },
});

