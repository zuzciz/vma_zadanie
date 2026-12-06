import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { getDb } from '../src/db';

export default function RootLayout() {
  // Otvorí databázu a spustí migrácie hneď pri štarte appky.
  useEffect(() => {
    getDb().catch((error) => console.error('Databázu sa nepodarilo otvoriť', error));
  }, []);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="expense/new" options={{ title: 'Nový výdavok' }} />
      <Stack.Screen name="expense/[id]" options={{ title: 'Upraviť výdavok' }} />
    </Stack>
  );
}
