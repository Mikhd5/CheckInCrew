import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Eyebrow, PrimaryButton, Card } from '../src/components/Screen';
import { BrandLogo } from '../src/components/BrandLogo';
import { t } from '../src/design/i18n';
import { getTheme, themes, type ThemeId } from '../src/design/tokens';
import { usePreferences } from '../src/state/PreferencesProvider';

const themeIds: ThemeId[] = ['midnight', 'aurora', 'sunset', 'sakura', 'ocean', 'forest', 'daylight'];

export default function PreferencesScreen() {
  const { language, theme, setTheme, reduceMotion, setReduceMotion, completeSetup } = usePreferences();
  const palette = getTheme(theme);

  const finish = async () => {
    await completeSetup();
    router.replace('/auth');
  };

  return (
    <Screen contentStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingTop: 26, paddingBottom: 22 }}>
      <View style={{ gap: 24 }}>
        <View style={styles.top}>
          <Pressable onPress={() => router.back()} style={[styles.back, { borderColor: palette.border, backgroundColor: palette.surface }]}>
            <Ionicons name="arrow-back" size={18} color={palette.text} />
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <BrandLogo size={38} />
            <Text style={{ color: palette.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>02 / 03</Text>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Eyebrow>STEP 02 · YOUR SPACE</Eyebrow>
          <Text style={[styles.title, { color: palette.text }]}>{t(language, 'preferencesTitle')}</Text>
          <Text style={[styles.subtitle, { color: palette.muted }]}>{t(language, 'preferencesSubtitle')}</Text>
        </View>

        <View style={{ gap: 12 }}>
          <Text style={[styles.label, { color: palette.muted }]}>{t(language, 'appearance').toUpperCase()}</Text>
          <View style={styles.themes}>
            {themeIds.map((id) => {
              const item = themes[id];
              const selected = theme === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setTheme(id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: item.background,
                      borderColor: selected ? item.accent : item.border,
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  <View style={[styles.swatch, { backgroundColor: item.accent }]} />
                  <Text style={{ color: item.text, fontSize: 11, fontWeight: '800' }}>{item.label}</Text>
                  {selected ? <Ionicons name="checkmark-circle" size={16} color={item.accent} /> : <View style={{ height: 16 }} />}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Card style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 15 }}>
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={{ color: palette.text, fontSize: 15, fontWeight: '800' }}>{t(language, 'reduceMotion')}</Text>
              <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 18 }}>{t(language, 'reduceMotionCopy')}</Text>
            </View>
            <Switch
              value={reduceMotion}
              onValueChange={setReduceMotion}
              trackColor={{ false: palette.border, true: palette.accent }}
              thumbColor={palette.text}
            />
          </View>
        </Card>
      </View>

      <PrimaryButton title={t(language, 'continue')} onPress={finish} icon={<Ionicons name="arrow-forward" size={18} color={palette.background} />} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -1.3 },
  subtitle: { fontSize: 15, lineHeight: 23, maxWidth: 320 },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  themes: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  themeOption: { width: '31%', minHeight: 75, borderRadius: 15, padding: 10, justifyContent: 'space-between', alignItems: 'flex-start' },
  swatch: { width: 20, height: 20, borderRadius: 7 },
});
