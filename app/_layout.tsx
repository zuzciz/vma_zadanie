import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { getDb } from '../src/db';
import { colors } from '../src/theme';

export default function RootLayout() {
  // Otvorí databázu a spustí migrácie hneď pri štarte appky.
  useEffect(() => {
    getDb().catch((error) => console.error('Databázu sa nepodarilo otvoriť', error));
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.navy },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="expense/new" options={{ title: 'Nový výdavok' }} />
        <Stack.Screen name="expense/[id]" options={{ title: 'Upraviť výdavok' }} />
      </Stack>
    </>
  );
}
