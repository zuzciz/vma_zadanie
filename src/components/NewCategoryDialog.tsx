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
          <Text style={styles.title}>Nová kategória</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError(null);
            }}
            placeholder="Názov kategórie"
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
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  error: { color: '#c62828', fontSize: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  cancel: { paddingVertical: 10, paddingHorizontal: 14 },
  cancelText: { fontSize: 16, color: '#666' },
  save: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.6 },
});
