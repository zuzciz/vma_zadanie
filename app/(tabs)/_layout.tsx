import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Výdavky' }} />
      <Tabs.Screen name="prehlad" options={{ title: 'Prehľad' }} />
    </Tabs>
  );
}
