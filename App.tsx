import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BreathingListScreen from './src/screens/BreathingListScreen';
import BreathingExerciseScreen from './src/screens/BreathingExerciseScreen';
import MeditateScreen from './src/screens/MeditateScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import { usePushNotifications } from './src/hooks/usePushNotifications';
import { trackScreen } from './src/lib/analytics';
import { colors, fonts } from './src/theme';
import TabIcon, { type TabKey } from './src/components/TabIcon';
import type { Exercise } from './src/types/breathing';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'meditate', label: 'Meditate' },
  { key: 'breathe', label: 'Breathe' },
  { key: 'journey', label: 'Journey' },
  { key: 'settings', label: 'Settings' },
];

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('meditate');

  usePushNotifications();

  useEffect(() => {
    trackScreen(activeTab === 'breathe' && selectedExercise ? `/breathe/${selectedExercise.id}` : `/${activeTab}`);
  }, [activeTab, selectedExercise]);

  const [fontsLoaded, fontError] = useFonts({ Fredoka_600SemiBold, Nunito_600SemiBold, Nunito_800ExtraBold });
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  function renderCurrentTab() {
    switch (activeTab) {
      case 'meditate':
        return <MeditateScreen />;
      case 'journey':
        return <JourneyScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'breathe':
      default:
        if (selectedExercise) {
          return (
            <BreathingExerciseScreen
              exercise={selectedExercise}
              onBack={() => setSelectedExercise(null)}
            />
          );
        }

        return <BreathingListScreen onSelectExercise={setSelectedExercise} />;
    }
  }

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <View style={styles.app}>
        <View style={styles.content}>{renderCurrentTab()}</View>
        <SafeAreaView style={styles.tabBar} edges={['bottom']}>
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab;

            return (
              <Pressable
                key={tab.key}
                style={styles.tabItem}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveTab(tab.key)}
              >
                <TabIcon tab={tab.key} color={isActive ? colors.sun : colors.mist} />
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </SafeAreaView>
      </View>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.dusk,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.dusk,
    paddingTop: 10,
    paddingBottom: 14,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  tabLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.mist,
  },
  tabLabelActive: {
    color: colors.sun,
  },
});
