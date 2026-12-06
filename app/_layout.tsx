import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { getDb } from '../src/db';
import { colors, heroGradient } from '../src/theme';

export default function RootLayout() {
  const [showIntro, setShowIntro] = useState(true);
  const [opacity] = useState(() => new Animated.Value(1));

  // Otvorí databázu a spustí migrácie; úvodná obrazovka sa ukáže aspoň na 1,2 s a potom zmizne.
  useEffect(() => {
    const minDelay = new Promise((resolve) => setTimeout(resolve, 1200));
    Promise.all([getDb(), minDelay])
      .catch((error) => console.error('Databázu sa nepodarilo otvoriť', error))
      .finally(() => {
        Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() =>
          setShowIntro(false)
        );
      });
  }, [opacity]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.navy },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitle: 'Späť',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Výdavky' }} />
        <Stack.Screen name="expense/new" options={{ title: 'Nový výdavok' }} />
        <Stack.Screen name="expense/[id]" options={{ title: 'Upraviť výdavok' }} />
      </Stack>

      {showIntro && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
          <LinearGradient colors={heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.intro}>
            <View style={styles.logo}>
              <MaterialCommunityIcons name="run-fast" size={72} color={colors.white} />
              <View style={styles.coin}>
                <Text style={styles.coinText}>€</Text>
              </View>
            </View>
            <Text style={styles.title}>Výdavky športovca</Text>
            <Text style={styles.slogan}>Každé euro na ceste k cieľu</Text>
          </LinearGradient>
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  intro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  logo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  coin: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: { color: colors.navy, fontSize: 20, fontWeight: '800' },
  title: { color: colors.white, fontSize: 30, fontWeight: '800', textAlign: 'center' },
  slogan: { color: colors.sky, fontSize: 17, textAlign: 'center' },
});