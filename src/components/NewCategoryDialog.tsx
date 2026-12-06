import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { addCategory, ValidationError } from '../repositories';
import { cardShadow, colors, radius } from '../theme';
import { Category } from '../types';

type Props = {
  onClose: () => void;
  /** Zavolá sa po úspešnom uložení novej kategórie. */
  onAdded: (category: Category) => void;
};

/** Dialóg s jedným poľom na názov novej vlastnej kategórie (rodič ho montuje len keď je otvorený). */
export function NewCategoryDialog({ onClose, onAdded }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const category = await addCategory(name);
      onAdded(category);
    } catch (e) {
      setError(e instanceof ValidationError ? e.message : 'Kategóriu sa nepodarilo uložiť');
      setSaving(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.titleRow}>
            <MaterialCommunityIcons name="tag-plus" size={24} color={colors.primary} />
            <Text style={styles.title}>Nová kategória</Text>
          </View>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError(null);
            }}
            placeholder="Názov kategórie"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Názov kategórie"
            autoFocus
            maxLength={60}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" style={styles.cancel} onPress={onClose}>
              <Text style={styles.cancelText}>Zrušiť</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={[styles.save, saving && styles.disabled]}
              onPress={save}
              disabled={saving}
            >
              <Text style={styles.saveText}>Uložiť</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11,37,69,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 10, ...cardShadow },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 19, fontWeight: '800', color: colors.navy },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  error: { color: colors.danger, fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  cancel: { paddingVertical: 10, paddingHorizontal: 14 },
  cancelText: { fontSize: 16, color: colors.muted, fontWeight: '600' },
  save: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  saveText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 },
});
