import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import { getCategories, MAX_NOTE_LENGTH, ValidationError } from '../repositories';
import { Category } from '../types';
import { parseAmount, todayString } from '../utils';
import { CategoryPicker } from './CategoryPicker';
import { DateField } from './DateField';

type Props = {
  /** Zavolá sa s hodnotami z formulára, keď prešla validácia v UI. */
  onSubmit: (values: {
    amountCents: number;
    date: string;
    categoryId: number;
    note: string | null;
  }) => Promise<void>;
};

/** Formulár výdavku: suma, dátum, kategória, poznámka a tlačidlo „Uložiť". */
export function ExpenseForm({ onSubmit }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayString());
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((e) => console.error('Kategórie sa nepodarilo načítať', e));
  }, []);

  const save = async () => {
    if (saving) return;
    const parsed = parseAmount(amount);
    setAmountError(parsed.ok ? null : parsed.error);
    setCategoryError(categoryId == null ? 'Vyber kategóriu' : null);
    setFormError(null);
    if (!parsed.ok || categoryId == null) return;

    setSaving(true);
    try {
      await onSubmit({
        amountCents: parsed.cents,
        date,
        categoryId,
        note: note.trim() === '' ? null : note,
      });
    } catch (e) {
      setFormError(e instanceof ValidationError ? e.message : 'Výdavok sa nepodarilo uložiť');
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Suma (€)</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0,00"
          accessibilityLabel="Suma"
        />
        {amountError && <Text style={styles.error}>{amountError}</Text>}

        <Text style={styles.label}>Dátum</Text>
        <DateField value={date} onChange={setDate} />

        <Text style={styles.label}>Kategória</Text>
        <CategoryPicker
          categories={categories}
          selectedId={categoryId}
          onSelect={(id) => {
            setCategoryId(id);
            setCategoryError(null);
          }}
        />
        {categoryError && <Text style={styles.error}>{categoryError}</Text>}

        <Text style={styles.label}>Poznámka</Text>
        <TextInput
          style={[styles.input, styles.note]}
          value={note}
          onChangeText={setNote}
          maxLength={MAX_NOTE_LENGTH}
          multiline
          placeholder="Nepovinná poznámka"
          accessibilityLabel="Poznámka"
        />

        {formError && <Text style={styles.error}>{formError}</Text>}

        <Pressable
          accessibilityRole="button"
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.buttonText}>Uložiť</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 6 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  note: { minHeight: 80, textAlignVertical: 'top' },
  error: { color: '#c62828', fontSize: 14 },
  button: {
    marginTop: 20,
    backgroundColor: '#208AEF',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
