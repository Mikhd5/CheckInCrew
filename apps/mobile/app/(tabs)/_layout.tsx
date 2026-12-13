import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getTheme } from '../../src/design/tokens';
import { t } from '../../src/design/i18n';
import { useAuth } from '../../src/state/AuthProvider';
import { usePreferences } from '../../src/state/PreferencesProvider';
import { LoadingState } from '../../src/components/Screen';

export default function TabLayout() {
  const { session, isLoading } = useAuth();
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);

  if (isLoading) return <LoadingState label={t(language, 'loading')} />;
  if (!session) return <Redirect href="/auth" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accentText,
        tabBarInactiveTintColor: palette.mutedSoft,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          height: 86,
          paddingTop: 10,
          paddingBottom: 22,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
        sceneStyle: { backgroundColor: palette.background },
      }}
    >
      <Tabs.Screen name="today" options={{ title: t(language, 'todayTab'), tabBarIcon: ({ color, size }) => <Ionicons name="sunny-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="explore" options={{ title: t(language, 'exploreTab'), tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="create" options={{ title: t(language, 'createTab'), tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="crew" options={{ title: t(language, 'crewTab'), tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={String(color)} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: t(language, 'profileTab'), tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" color={String(color)} size={size} /> }} />
    </Tabs>
  );
}
