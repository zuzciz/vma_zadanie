import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius } from '../theme';
import { formatDate } from '../utils';

type Props = {
  /** Dátum vo formáte RRRR-MM-DD. */
  value: string;
  onChange: (date: string) => void;
};

const pad = (n: number) => String(n).padStart(2, '0');

function toDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Pole s dátumom zobrazeným ako DD.MM.RRRR; po klepnutí otvorí systémový výber dátumu. */
export function DateField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && selected) onChange(toDateString(selected));
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dátum"
        style={styles.field}
        onPress={() => setOpen((o) => !o)}
      >
        <Text style={styles.text}>{formatDate(value)}</Text>
        <MaterialCommunityIcons name="chevron-down" size={22} color={colors.primary} />
      </Pressable>
      {open && (
        <DateTimePicker
          value={toDate(value)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={handleChange}
          accentColor={colors.primary}
          themeVariant="light"
          textColor={colors.text}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  text: { fontSize: 16, color: colors.text, fontWeight: '600' },
});
