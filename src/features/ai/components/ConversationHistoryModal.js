// src/features/ai/components/ConversationHistoryModal.js

import React from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../styles/ThemeContext';

export default function ConversationHistoryModal({
  visible,
  conversations = [],
  activeConversationId,
  onClose,
  onSelect,
  onNew,
  onDelete,
}) {
  const { colors } = useTheme();

  const confirmDelete = (conv) => {
    Alert.alert(
      'Eliminar conversación',
      `¿Deseas eliminar "${conv.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => onDelete?.(conv.id),
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Historial de conversaciones
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              onNew?.();
              onClose?.();
            }}
            style={[styles.newBtn, { backgroundColor: colors.ai }]}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.newBtnText}>Nueva conversación</Text>
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {conversations.length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Aún no hay conversaciones guardadas.
              </Text>
            ) : (
              conversations.map(conv => {
                const isActive = conv.id === activeConversationId;
                return (
                  <Pressable
                    key={conv.id}
                    onPress={() => {
                      onSelect?.(conv.id);
                      onClose?.();
                    }}
                    style={[
                      styles.item,
                      {
                        backgroundColor: isActive ? colors.aiLight : colors.background,
                        borderColor: isActive ? colors.ai : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.itemContent}>
                      <Text
                        style={[styles.itemTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {conv.title}
                      </Text>
                      <Text
                        style={[styles.itemPreview, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {conv.last_message || `${conv.message_count || 0} mensajes`}
                      </Text>
                    </View>

                    <Pressable onPress={() => confirmDelete(conv)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={17} color={colors.danger} />
                    </Pressable>
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 18, fontWeight: '800' },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  newBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  list: { gap: 9, paddingBottom: 16 },
  emptyText: { fontSize: 13, textAlign: 'center', paddingVertical: 20 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
  },
  itemContent: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  itemPreview: { fontSize: 12 },
});

