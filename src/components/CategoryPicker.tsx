import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Category } from '../types';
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
        <Text style={[styles.text, !selected && styles.placeholder]}>
          {selected ? selected.name : 'Vyber kategóriu'}
        </Text>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.title}>Kategória</Text>
            <FlatList
              data={categories}
              keyExtractor={(c) => String(c.id)}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.option}
                  onPress={() => {
                    onSelect(item.id);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.text, item.id === selectedId && styles.active]}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
            />
            <Pressable
              accessibilityRole="button"
              style={styles.option}
              onPress={() => {
                setOpen(false);
                setDialogOpen(true);
              }}
            >
              <Text style={styles.newCategory}>+ Nová kategória</Text>
            </Pressable>
            <Pressable style={styles.option} onPress={() => setOpen(false)}>
              <Text style={styles.cancel}>Zrušiť</Text>
            </Pressable>
          </View>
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
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  text: { fontSize: 16 },
  placeholder: { color: '#888' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: { backgroundColor: '#fff', borderRadius: 12, padding: 12, maxHeight: '80%' },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8, paddingHorizontal: 8 },
  option: { paddingVertical: 12, paddingHorizontal: 8 },
  active: { fontWeight: '700', color: '#208AEF' },
  newCategory: { fontSize: 16, fontWeight: '600', color: '#208AEF' },
  cancel: { fontSize: 16, color: '#666' },
});
