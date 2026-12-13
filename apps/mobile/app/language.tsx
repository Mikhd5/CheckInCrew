import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Eyebrow, PrimaryButton } from '../src/components/Screen';
import { BrandLogo } from '../src/components/BrandLogo';
import { languageOptions, t } from '../src/design/i18n';
import { getTheme } from '../src/design/tokens';
import { usePreferences } from '../src/state/PreferencesProvider';

export default function LanguageScreen() {
  const { language, setLanguage, theme } = usePreferences();
  const palette = getTheme(theme);

  return (
    <Screen contentStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingTop: 26, paddingBottom: 22 }}>
      <View style={{ gap: 28 }}>
        <View style={styles.brandRow}>
          <BrandLogo size={82} />
          <Text style={{ color: palette.text, fontSize: 18, fontWeight: '900', letterSpacing: -0.5 }}>CheckInCrew</Text>
        </View>

        <View style={{ gap: 10 }}>
          <Eyebrow>STEP 01 · LANGUAGE</Eyebrow>
          <Text style={[styles.title, { color: palette.text }]}>{t(language, 'languageTitle')}</Text>
          <Text style={[styles.subtitle, { color: palette.muted }]}>{t(language, 'languageSubtitle')}</Text>
        </View>

        <View style={{ gap: 10 }}>
          {languageOptions.map((option) => {
            const selected = language === option.code;
            return (
              <Pressable
                key={option.code}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setLanguage(option.code)}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: selected ? palette.accentSoft : palette.surface,
                    borderColor: selected ? palette.accent : palette.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ color: palette.text, fontSize: 16, fontWeight: '800' }}>{option.local}</Text>
                  <Text style={{ color: palette.muted, fontSize: 12 }}>{option.name}</Text>
                </View>
                {selected ? <Ionicons name="checkmark-circle" size={23} color={palette.accent} /> : <View style={[styles.radio, { borderColor: palette.mutedSoft }]} />}
              </Pressable>
            );
          })}
        </View>
      </View>

      <PrimaryButton title={t(language, 'continue')} onPress={() => router.push('/preferences')} icon={<Ionicons name="arrow-forward" size={18} color={palette.background} />} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  title: { fontSize: 34, lineHeight: 39, fontWeight: '900', letterSpacing: -1.3 },
  subtitle: { fontSize: 15, lineHeight: 23, maxWidth: 320 },
  option: { minHeight: 72, borderRadius: 18, borderWidth: 1, paddingHorizontal: 17, paddingVertical: 13, flexDirection: 'row', alignItems: 'center' },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5 },
});
