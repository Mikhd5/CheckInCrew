import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Eyebrow } from '../src/components/Screen';
import { languageOptions, t } from '../src/design/i18n';
import { getTheme, themes, type ThemeId } from '../src/design/tokens';
import { useAuth } from '../src/state/AuthProvider';
import { usePreferences } from '../src/state/PreferencesProvider';

const themeIds: ThemeId[] = ['midnight', 'aurora', 'sunset', 'sakura', 'ocean', 'forest', 'daylight'];

export default function SettingsScreen() {
  const { session } = useAuth();
  const {
    language, theme, reduceMotion, weeklyGoal,
    setLanguage, setTheme, setReduceMotion, setWeeklyGoal,
  } = usePreferences();
  const palette = getTheme(theme);

  if (!session) return <Redirect href="/auth" />;

  return (
    <Screen>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} style={[styles.back, { borderColor: palette.border, backgroundColor: palette.surface }]}>
          <Ionicons name="arrow-back" size={18} color={palette.text} />
        </Pressable>
        <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>CHECKINCREW</Text>
      </View>

      <View style={{ gap: 9 }}>
        <Eyebrow>YOUR SPACE</Eyebrow>
        <Text style={[styles.title, { color: palette.text }]}>{t(language, 'settingsTitle')}</Text>
      </View>

      <Card>
        <View style={{ gap: 11 }}>
          <Text style={[styles.section, { color: palette.text }]}>{t(language, 'language')}</Text>
          <View style={styles.languageGrid}>
            {languageOptions.map((option) => (
              <Pressable
                key={option.code}
                onPress={() => setLanguage(option.code)}
                style={[
                  styles.language,
                  { backgroundColor: language === option.code ? palette.accentSoft : palette.surfaceRaised, borderColor: language === option.code ? palette.accent : palette.border },
                ]}
              >
                <Text style={{ color: palette.text, fontSize: 13, fontWeight: '800' }}>{option.local}</Text>
                {language === option.code && <Ionicons name="checkmark" size={15} color={palette.accentText} />}
              </Pressable>
            ))}
          </View>
        </View>
      </Card>

      <Card>
        <View style={{ gap: 13 }}>
          <Text style={[styles.section, { color: palette.text }]}>{t(language, 'theme')}</Text>
          <View style={styles.themeGrid}>
            {themeIds.map((id) => {
              const item = themes[id];
              const selected = id === theme;
              return (
                <Pressable
                  key={id}
                  onPress={() => setTheme(id)}
                  style={[
                    styles.themeChip,
                    { backgroundColor: item.background, borderColor: selected ? item.accent : item.border, borderWidth: selected ? 2 : 1 },
                  ]}
                >
                  <View style={[styles.swatch, { backgroundColor: item.accent }]} />
                  <Text style={{ color: item.text, fontSize: 11, fontWeight: '800' }}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

      <Card>
        <View style={{ gap: 15 }}>
          <Text style={[styles.section, { color: palette.text }]}>{t(language, 'weeklyTarget')}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 7 }}>
            {[3, 4, 5, 6, 7].map((days) => (
              <Pressable
                key={days}
                onPress={() => setWeeklyGoal(days)}
                style={[
                  styles.goal,
                  { backgroundColor: weeklyGoal === days ? palette.accentSoft : palette.surfaceRaised, borderColor: weeklyGoal === days ? palette.accent : palette.border },
                ]}
              >
                <Text style={{ color: weeklyGoal === days ? palette.accentText : palette.text, fontWeight: '900' }}>{days}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '800' }}>{t(language, 'reduceMotion')}</Text>
              <Text style={{ color: palette.muted, fontSize: 12 }}>{t(language, 'reduceMotionCopy')}</Text>
            </View>
            <Switch value={reduceMotion} onValueChange={setReduceMotion} trackColor={{ false: palette.border, true: palette.accent }} thumbColor={palette.text} />
          </View>
        </View>
      </Card>

      <Card style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', gap: 11, alignItems: 'flex-start' }}>
          <Ionicons name="notifications-outline" color={palette.accent} size={20} />
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={{ color: palette.text, fontSize: 14, fontWeight: '800' }}>{t(language, 'notifications')}</Text>
            <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 18 }}>{t(language, 'notificationsCopy')}</Text>
          </View>
        </View>
      </Card>

      <Text style={{ color: palette.mutedSoft, fontSize: 10, textAlign: 'center', letterSpacing: 0.7 }}>CHECKINCREW · SHOW UP. LEVEL UP. TOGETHER.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1.1 },
  section: { fontSize: 15, fontWeight: '900' },
  languageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  language: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeChip: { width: '31%', minHeight: 62, borderRadius: 13, padding: 9, justifyContent: 'space-between' },
  swatch: { width: 17, height: 17, borderRadius: 6 },
  goal: { flex: 1, height: 42, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
