import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { getCategoryColor, getCategoryIcon } from '../theme';

type Props = {
  categoryId: number;
  name: string;
  size?: number;
};

/** Farebný krúžok so športovou ikonou kategórie. */
export function CategoryIcon({ categoryId, name, size = 40 }: Props) {
  const color = getCategoryColor(categoryId);
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color + '22' },
      ]}
    >
      <MaterialCommunityIcons name={getCategoryIcon(name)} size={size * 0.55} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});
