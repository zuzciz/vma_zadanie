import { useEffect, useState } from 'react';
import {
  Alert,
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
import { formatAmount, parseAmount, todayString } from '../utils';
import { CategoryPicker } from './CategoryPicker';
import { DateField } from './DateField';

export type ExpenseFormValues = {
  amountCents: number;
  date: string;
  categoryId: number;
  note: string | null;
};

type Props = {
  /** Predvyplnené hodnoty pri úprave existujúceho výdavku. */
  initialValues?: ExpenseFormValues;
  /** Ak je zadané (len pri úprave), formulár zobrazí tlačidlo „Zmazať“ s potvrdením. */
  onDelete?: () => Promise<void>;
  /** Zavolá sa s hodnotami z formulára, keď prešla validácia v UI. */
  onSubmit: (values: {
    amountCents: number;
    date: string;
    categoryId: number;
    note: string | null;
  }) => Promise<void>;
};

/** Formulár výdavku: suma, dátum, kategória, poznámka a tlačidlo „Uložiť". */
export function ExpenseForm({ onSubmit, initialValues, onDelete }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [amount, setAmount] = useState(
    initialValues ? formatAmount(initialValues.amountCents).replace(' €', '') : ''
  );
  const [date, setDate] = useState(initialValues?.date ?? todayString());
  const [categoryId, setCategoryId] = useState<number | null>(initialValues?.categoryId ?? null);
  const [note, setNote] = useState(initialValues?.note ?? '');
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

  const confirmDelete = () => {
    if (!onDelete || saving) return;
    Alert.alert('Zmazať výdavok?', 'Výdavok sa trvale odstráni.', [
      { text: 'Zrušiť', style: 'cancel' },
      {
        text: 'Zmazať',
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            await onDelete();
          } catch {
            setFormError('Výdavok sa nepodarilo zmazať');
            setSaving(false);
          }
        },
      },
    ]);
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
          onCategoryAdded={(category) => {
            setCategories((prev) => [...prev, category]);
            setCategoryId(category.id);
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

        {onDelete && (
          <Pressable
            accessibilityRole="button"
            style={[styles.deleteButton, saving && styles.buttonDisabled]}
            onPress={confirmDelete}
            disabled={saving}
          >
            <Text style={styles.deleteButtonText}>Zmazať</Text>
          </Pressable>
        )}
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
  deleteButton: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#c62828',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteButtonText: { color: '#c62828', fontSize: 16, fontWeight: '600' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
