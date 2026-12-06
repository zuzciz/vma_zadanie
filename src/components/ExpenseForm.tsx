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
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { getCategories, MAX_NOTE_LENGTH, ValidationError } from '../repositories';
import { cardShadow, colors, radius } from '../theme';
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

/** Základné kategórie v pevnom poradí, potom vlastné podľa abecedy (rovnako ako getCategories). */
function sortCategories(list: Category[]): Category[] {
  const defaults = list.filter((c) => c.isDefault);
  const custom = list
    .filter((c) => !c.isDefault)
    .sort((a, b) => a.name.localeCompare(b.name, 'sk'));
  return [...defaults, ...custom];
}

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
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Suma (€)</Text>
          <View style={styles.amountRow}>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0,00"
              placeholderTextColor={colors.primaryLight}
              accessibilityLabel="Suma"
            />
            <Text style={styles.currency}>€</Text>
          </View>
        </View>
        {amountError && <Text style={styles.error}>{amountError}</Text>}

        <View style={styles.card}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons name="calendar" size={18} color={colors.primary} />
            <Text style={styles.label}>Dátum</Text>
          </View>
          <DateField value={date} onChange={setDate} />

          <View style={styles.labelRow}>
            <MaterialCommunityIcons name="shape-outline" size={18} color={colors.primary} />
            <Text style={styles.label}>Kategória</Text>
          </View>
          <CategoryPicker
            categories={categories}
            selectedId={categoryId}
            onSelect={(id) => {
              setCategoryId(id);
              setCategoryError(null);
            }}
            onCategoryAdded={(category) => {
              setCategories((prev) => sortCategories([...prev, category]));
              setCategoryId(category.id);
              setCategoryError(null);
            }}
          />
          {categoryError && <Text style={styles.error}>{categoryError}</Text>}

          <View style={styles.labelRow}>
            <MaterialCommunityIcons name="note-text-outline" size={18} color={colors.primary} />
            <Text style={styles.label}>Poznámka</Text>
          </View>
          <TextInput
            style={[styles.input, styles.note]}
            value={note}
            onChangeText={setNote}
            maxLength={MAX_NOTE_LENGTH}
            multiline
            placeholder="Nepovinná poznámka"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Poznámka"
          />
        </View>

        {formError && <Text style={styles.error}>{formError}</Text>}

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            (saving || pressed) && styles.buttonDisabled,
          ]}
          onPress={save}
          disabled={saving}
        >
          <MaterialCommunityIcons name="check" size={20} color={colors.white} />
          <Text style={styles.buttonText}>Uložiť</Text>
        </Pressable>

        {onDelete && (
          <Pressable
            accessibilityRole="button"
            style={[styles.deleteButton, saving && styles.buttonDisabled]}
            onPress={confirmDelete}
            disabled={saving}
          >
            <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Zmazať</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  amountCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    paddingVertical: 18,
    paddingHorizontal: 20,
    ...cardShadow,
  },
  amountLabel: { color: colors.sky, fontSize: 14, fontWeight: '600' },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  amountInput: {
    flex: 1,
    minWidth: 0,
    color: colors.white,
    fontSize: 36,
    fontWeight: '800',
    paddingVertical: 4,
  },
  currency: { color: colors.primaryLight, fontSize: 30, fontWeight: '700' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 8,
    ...cardShadow,
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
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
  note: { minHeight: 80, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 14, fontWeight: '600', marginLeft: 4 },
  button: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 15,
    alignItems: 'center',
    ...cardShadow,
  },
  buttonDisabled: { opacity: 0.6 },
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteButtonText: { color: colors.danger, fontSize: 16, fontWeight: '700' },
  buttonText: { color: colors.white, fontSize: 17, fontWeight: '700' },
});
