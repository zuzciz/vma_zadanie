import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, radius } from '../theme';
import { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { NewCategoryDialog } from './NewCategoryDialog';

type Props = {
  categories: Category[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  /** Zavolá sa po pridaní vlastnej kategórie cez „+ Nová kategória“. */
  onCategoryAdded: (category: Category) => void;
};

/** Pole „Kategória": po klepnutí otvorí výber so všetkými kategóriami. */
export function CategoryPicker({ categories, selectedId, onSelect, onCategoryAdded }: Props) {
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const selected = categories.find((c) => c.id === selectedId);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kategória"
        style={styles.field}
        onPress={() => setOpen(true)}
      >
        {selected ? (
          <CategoryIcon categoryId={selected.id} name={selected.name} size={30} />
        ) : (
          <MaterialCommunityIcons name="shape-outline" size={24} color={colors.muted} />
        )}
        <Text style={[styles.text, styles.fieldText, !selected && styles.placeholder]}>
          {selected ? selected.name : 'Vyber kategóriu'}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={22} color={colors.primary} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.title}>Kategória</Text>
            <FlatList
              data={categories}
              keyExtractor={(c) => String(c.id)}
              renderItem={({ item }) => (
                <Pressable
                  style={[styles.option, item.id === selectedId && styles.optionActive]}
                  onPress={() => {
                    onSelect(item.id);
                    setOpen(false);
                  }}
                >
                  <CategoryIcon categoryId={item.id} name={item.name} size={36} />
                  <Text style={[styles.text, styles.optionText, item.id === selectedId && styles.active]}>
                    {item.name}
                  </Text>
                  {item.id === selectedId && (
                    <MaterialCommunityIcons name="check-circle" size={22} color={colors.primary} />
                  )}
                </Pressable>
              )}
            />
            <Pressable
              accessibilityRole="button"
              style={styles.option}
              onPress={() => {
                setOpen(false);
                // Na iOS sa druhé modálne okno neotvorí, kým sa prvé ešte zatvára.
                setTimeout(() => setDialogOpen(true), Platform.OS === 'ios' ? 350 : 0);
              }}
            >
              <View style={styles.newIcon}>
                <MaterialCommunityIcons name="plus" size={22} color={colors.white} />
              </View>
              <Text style={styles.newCategory}>+ Nová kategória</Text>
            </Pressable>
            <Pressable style={styles.cancelOption} onPress={() => setOpen(false)}>
              <Text style={styles.cancel}>Zrušiť</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
      {dialogOpen && (
        <NewCategoryDialog
          onClose={() => setDialogOpen(false)}
          onAdded={(category) => {
            setDialogOpen(false);
            onCategoryAdded(category);
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: colors.background,
  },
  fieldText: { flex: 1, fontWeight: '600' },
  text: { fontSize: 16, color: colors.text },
  placeholder: { color: colors.muted, fontWeight: '400' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11,37,69,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    maxHeight: '85%',
    ...cardShadow,
  },
  title: { fontSize: 19, fontWeight: '800', marginBottom: 8, paddingHorizontal: 6, color: colors.navy },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
  },
  optionActive: { backgroundColor: colors.sky },
  optionText: { flex: 1 },
  active: { fontWeight: '700', color: colors.primary },
  newIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newCategory: { fontSize: 16, fontWeight: '700', color: colors.primary },
  cancelOption: { paddingVertical: 12, alignItems: 'center' },
  cancel: { fontSize: 16, color: colors.muted, fontWeight: '600' },
});
