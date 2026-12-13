import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Field, PrimaryButton, Eyebrow } from '../../src/components/Screen';
import { t } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { getLocalDate, getLocalTimeZone, supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/state/AuthProvider';
import { usePreferences } from '../../src/state/PreferencesProvider';

const categoryValues = ['Activity', 'Learning', 'Wellness', 'Lifestyle', 'Creativity'];
const durations = [7, 14, 21, 30];

export default function CreateScreen() {
  const { user } = useAuth();
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);
  const params = useLocalSearchParams<{ title?: string; action?: string; description?: string; category?: string; duration?: string }>();
  const [title, setTitle] = useState('');
  const [action, setAction] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Activity');
  const [duration, setDuration] = useState(7);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (typeof params.title === 'string') setTitle(params.title);
    if (typeof params.action === 'string') setAction(params.action);
    if (typeof params.description === 'string') setDescription(params.description);
    if (typeof params.category === 'string' && categoryValues.includes(params.category)) setCategory(params.category);
    if (typeof params.duration === 'string' && durations.includes(Number(params.duration))) setDuration(Number(params.duration));
  }, [params.title, params.action, params.description, params.category, params.duration]);

  const categoryLabel = (value: string) => {
    const keys: Record<string, string> = {
      Activity: 'categoryActivity', Learning: 'categoryLearning', Wellness: 'categoryWellness',
      Lifestyle: 'categoryLifestyle', Creativity: 'categoryCreativity',
    };
    return t(language, keys[value] || value);
  };

  const create = async () => {
    setError('');
    setSuccess('');
    if (!title.trim() || !action.trim()) {
      setError(t(language, 'fieldRequired'));
      return;
    }
    if (!user) return;
    setBusy(true);
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('timezone')
        .eq('id', user.id)
        .maybeSingle();
      if (profileError) throw profileError;

      const { error: insertError } = await supabase.from('challenges').insert({
        creator_id: user.id,
        title: title.trim(),
        daily_action: action.trim(),
        description: description.trim(),
        category,
        duration_days: duration,
        starts_on: getLocalDate(profile?.timezone || getLocalTimeZone()),
        visibility: 'private',
        status: 'active',
      });
      if (insertError) throw insertError;
      setSuccess(t(language, 'challengeCreated'));
      router.replace('/(tabs)/today');
    } catch (createError) {
      console.warn('Challenge creation failed:', createError);
      setError(t(language, 'challengeError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: 8 }}>
        <Eyebrow>MAKE IT HAPPEN TOGETHER</Eyebrow>
        <Text style={[styles.title, { color: palette.text }]}>{t(language, 'createTitle')}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 21 }}>{t(language, 'createSubtitle')}</Text>
      </View>

      <Card>
        <View style={{ gap: 15 }}>
          <Field label={t(language, 'challengeName')} value={title} onChangeText={setTitle} placeholder="e.g. Read 10 pages" autoCapitalize="sentences" maxLength={48} />
          <Field label={t(language, 'dailyAction')} value={action} onChangeText={setAction} placeholder="What will you do each day?" multiline maxLength={140} />
          <Field label={t(language, 'description')} value={description} onChangeText={setDescription} placeholder="Why does this matter to you?" multiline maxLength={180} />
        </View>
      </Card>

      <Card>
        <View style={{ gap: 13 }}>
          <Text style={{ color: palette.text, fontSize: 15, fontWeight: '900' }}>{t(language, 'category')}</Text>
          <View style={styles.chips}>
            {categoryValues.map((value) => {
              const selected = category === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => setCategory(value)}
                  style={[styles.chip, { backgroundColor: selected ? palette.accentSoft : palette.surfaceRaised, borderColor: selected ? palette.accent : palette.border }]}
                >
                  <Text style={{ color: selected ? palette.accentText : palette.muted, fontSize: 12, fontWeight: '800' }}>{categoryLabel(value)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={{ color: palette.text, fontSize: 15, fontWeight: '900', marginTop: 3 }}>{t(language, 'duration')}</Text>
          <View style={styles.chips}>
            {durations.map((value) => {
              const selected = duration === value;
              const label = t(language, 'days' + value);
              return (
                <Pressable
                  key={value}
                  onPress={() => setDuration(value)}
                  style={[styles.chip, { backgroundColor: selected ? palette.accentSoft : palette.surfaceRaised, borderColor: selected ? palette.accent : palette.border }]}
                >
                  <Text style={{ color: selected ? palette.accentText : palette.muted, fontSize: 12, fontWeight: '800' }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Card>

      <Card style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}>
          <Ionicons name="lock-closed-outline" color={palette.accent} size={19} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: palette.text, fontWeight: '900', fontSize: 14 }}>{t(language, 'privateDefault')}</Text>
            <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 18 }}>{t(language, 'privateCopy')}</Text>
          </View>
        </View>
      </Card>

      {error ? <Text style={{ color: '#FF8294', fontSize: 12, lineHeight: 18 }}>{error}</Text> : null}
      {success ? <Text style={{ color: palette.green, fontSize: 12 }}>{success}</Text> : null}
      <PrimaryButton title={t(language, 'publishChallenge')} loading={busy} onPress={create} icon={<Ionicons name="arrow-up-right" size={18} color={palette.background} />} />
      <Text style={{ color: palette.mutedSoft, fontSize: 10, lineHeight: 16, textAlign: 'center' }}>{t(language, 'createPrivacyFootnote')}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 36, fontWeight: '900', letterSpacing: -1.1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 10 },
});
