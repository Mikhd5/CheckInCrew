import { useCallback, useMemo, useState } from 'react';
import {
  ImageBackground,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, PrimaryButton, SectionTitle, Eyebrow } from '../../src/components/Screen';
import { t } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { getLocalDate, getLocalTimeZone, supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/state/AuthProvider';
import { usePreferences } from '../../src/state/PreferencesProvider';

type Challenge = {
  id: string;
  title: string;
  daily_action: string;
  description: string;
  category: string;
  duration_days: number;
  starts_on: string;
  status: string;
};

type CheckIn = { id: string; challenge_id: string; local_date: string; note: string };

const heroPhoto = 'https://images.pexels.com/photos/35962927/pexels-photo-35962927.jpeg?auto=compress&cs=tinysrgb&w=1400&h=1000&dpr=1';

function mondayOfThisWeek(timeZone: string) {
  const localDay = getLocalDate(timeZone);
  const [year, month, dayOfMonth] = localDay.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, dayOfMonth));
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  return date.toISOString().slice(0, 10);
}

function streakFor(checkins: CheckIn[], today: string) {
  const days = new Set(checkins.map((item) => item.local_date));
  const cursor = new Date(today + 'T00:00:00.000Z');
  if (!days.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!days.has(key)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export default function TodayScreen() {
  const { user } = useAuth();
  const { language, theme, weeklyGoal } = usePreferences();
  const palette = getTheme(theme);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [checkins, setCheckins] = useState<CheckIn[]>([]);
  const [timezone, setTimezone] = useState(getLocalTimeZone());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<Challenge | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError('');
    try {
      const membershipResult = await supabase
        .from('challenge_members')
        .select('challenge_id')
        .eq('user_id', user.id)
        .is('left_at', null);

      if (membershipResult.error) throw membershipResult.error;
      const challengeIds = Array.from(new Set((membershipResult.data || []).map((row) => row.challenge_id)));
      if (challengeIds.length === 0) {
        setChallenges([]);
        setCheckins([]);
      } else {
        const [challengeResult, checkinResult, profileResult] = await Promise.all([
          supabase.from('challenges')
            .select('id,title,daily_action,description,category,duration_days,starts_on,status')
            .in('id', challengeIds)
            .eq('status', 'active')
            .order('created_at', { ascending: false }),
          supabase.from('checkins')
            .select('id,challenge_id,local_date,note')
            .eq('user_id', user.id)
            .in('challenge_id', challengeIds)
              .order('local_date', { ascending: false }),
          supabase.from('profiles').select('timezone').eq('id', user.id).maybeSingle(),
        ]);
        if (challengeResult.error) throw challengeResult.error;
        if (checkinResult.error) throw checkinResult.error;
        if (profileResult.data?.timezone) setTimezone(profileResult.data.timezone);
        setChallenges((challengeResult.data || []) as Challenge[]);
        setCheckins((checkinResult.data || []) as CheckIn[]);
      }
    } catch (error) {
      console.warn('Today data could not be loaded:', error);
      setLoadError(t(language, 'databaseMissing'));
    } finally {
      setLoading(false);
    }
  }, [user, language]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = getLocalDate(timezone);
  const weekStart = mondayOfThisWeek(timezone);
  const weekDays = useMemo(
    () => new Set(checkins.filter((item) => item.local_date >= weekStart).map((item) => item.local_date)).size,
    [checkins, weekStart],
  );
  const streak = useMemo(() => streakFor(checkins, today), [checkins, today]);
  const dateLabel = useMemo(() => {
    const locale = language === 'uk' ? 'uk-UA' : language === 'sv' ? 'sv-SE' : language === 'es' ? 'es-ES' : language === 'de' ? 'de-DE' : 'en-US';
    return new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric', timeZone: timezone }).format(new Date());
  }, [language, timezone]);

  const saveCheckin = async () => {
    if (!selected || !user) return;
    setSaving(true);
    setNotice('');
    try {
      const { error } = await supabase.from('checkins').insert({
        challenge_id: selected.id,
        user_id: user.id,
        local_date: today,
        timezone,
        note: note.trim(),
      });
      if (error) {
        if (error.code === '23505') throw new Error(t(language, 'alreadyChecked'));
        throw error;
      }
      setSelected(null);
      setNote('');
      setNotice(t(language, 'checkinSaved'));
      await load();
    } catch (error) {
      const text = error instanceof Error ? error.message : t(language, 'authError');
      setNotice(text);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Screen>
        <View style={styles.top}>
          <View style={{ flex: 1, gap: 7 }}>
            <Eyebrow>{dateLabel.toUpperCase()}</Eyebrow>
            <Text style={[styles.title, { color: palette.text }]}>{t(language, 'todayTitle')}</Text>
            <Text style={[styles.subtitle, { color: palette.muted }]}>{t(language, 'todaySubtitle')}</Text>
          </View>
          <View style={[styles.brandMark, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}>
            <Text style={{ color: palette.accentText, fontWeight: '900', fontSize: 17 }}>cc</Text>
          </View>
        </View>

        <ImageBackground source={{ uri: heroPhoto }} imageStyle={{ borderRadius: 25, opacity: 0.55 }} style={styles.hero}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,8,17,0.44)', borderRadius: 25 }]} />
          <Eyebrow>{t(language, 'dailyMoment')}</Eyebrow>
          <Text style={styles.heroTitle}>{t(language, 'todayHeroTitle')}</Text>
          <Text style={styles.heroCopy}>{t(language, 'todayHeroCopy')}</Text>
          <Pressable onPress={() => router.push('/(tabs)/explore')} style={[styles.heroLink, { backgroundColor: palette.accent }]}>
            <Text style={{ color: palette.background, fontWeight: '900', fontSize: 13 }}>{t(language, 'exploreIdeas')}</Text>
            <Ionicons name="arrow-up-right" color={palette.background} size={17} />
          </Pressable>
        </ImageBackground>

        <SectionTitle title={t(language, 'yourChallenges')} action={
          <Pressable onPress={() => router.push('/(tabs)/create')}>
            <Text style={{ color: palette.accentText, fontSize: 12, fontWeight: '900' }}>+ {t(language, 'createTab')}</Text>
          </Pressable>
        } />

        {loading ? (
          <Card><Text style={{ color: palette.muted }}>{t(language, 'loading')}</Text></Card>
        ) : loadError ? (
          <Card>
            <Text style={{ color: palette.text, fontSize: 15, fontWeight: '800' }}>{loadError}</Text>
            <PrimaryButton title={t(language, 'retry')} onPress={load} secondary />
          </Card>
        ) : challenges.length === 0 ? (
          <Card style={{ padding: 21 }}>
            <View style={[styles.emptyIcon, { backgroundColor: palette.accentSoft }]}>
              <Ionicons name="sparkles-outline" size={24} color={palette.accentText} />
            </View>
            <Text style={{ color: palette.text, fontSize: 20, fontWeight: '900', letterSpacing: -0.5 }}>{t(language, 'emptyTitle')}</Text>
            <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>{t(language, 'emptyCopy')}</Text>
            <PrimaryButton title={t(language, 'createChallenge')} onPress={() => router.push('/(tabs)/create')} />
            <PrimaryButton title={t(language, 'exploreIdeas')} onPress={() => router.push('/(tabs)/explore')} secondary />
          </Card>
        ) : (
          challenges.map((challenge) => {
            const doneToday = checkins.some((item) => item.challenge_id === challenge.id && item.local_date === today);
            const challengeCheckins = checkins.filter((item) => item.challenge_id === challenge.id);
            return (
              <Card key={challenge.id} style={{ gap: 12 }}>
                <View style={styles.challengeHeader}>
                  <Text style={[styles.category, { color: palette.accentText }]}>{challenge.category.toUpperCase()}</Text>
                  <View style={[styles.privatePill, { backgroundColor: palette.accentSoft }]}>
                    <Ionicons name="lock-closed" size={10} color={palette.accentText} />
                    <Text style={{ color: palette.accentText, fontSize: 9, fontWeight: '900' }}>{t(language, 'privateLabel')}</Text>
                  </View>
                </View>
                <Text style={{ color: palette.text, fontSize: 21, lineHeight: 27, fontWeight: '900', letterSpacing: -0.5 }}>{challenge.title}</Text>
                <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 21 }}>{challenge.daily_action}</Text>
                <View style={styles.progressRow}>
                  <View style={{ flex: 1, height: 6, backgroundColor: palette.border, borderRadius: 99, overflow: 'hidden' }}>
                    <View style={{ width: Math.min(100, (challengeCheckins.length / challenge.duration_days) * 100) + '%', height: 6, backgroundColor: palette.accent, borderRadius: 99 }} />
                  </View>
                  <Text style={{ color: palette.muted, fontSize: 10, fontWeight: '800' }}>{challengeCheckins.length}/{challenge.duration_days}</Text>
                </View>
                <PrimaryButton
                  title={doneToday ? t(language, 'checkedIn') : t(language, 'checkIn')}
                  disabled={doneToday}
                  secondary={doneToday}
                  onPress={() => { setSelected(challenge); setNote(''); }}
                  icon={<Ionicons name={doneToday ? 'checkmark-circle' : 'checkmark'} size={18} color={doneToday ? palette.text : palette.background} />}
                />
              </Card>
            );
          })
        )}

        <SectionTitle title={t(language, 'thisWeek')} />
        <View style={styles.statsRow}>
          {[
            { value: String(streak), label: t(language, 'dayStreak'), icon: 'flame-outline' as const },
            { value: weekDays + '/' + weeklyGoal, label: t(language, 'weeklyGoal'), icon: 'calendar-outline' as const },
            { value: String(checkins.length), label: t(language, 'totalCheckins'), icon: 'checkmark-done-outline' as const },
          ].map((stat) => (
            <Card key={stat.label} style={styles.statCard}>
              <Ionicons name={stat.icon} size={17} color={palette.accent} />
              <Text style={{ color: palette.text, fontSize: 23, fontWeight: '900' }}>{stat.value}</Text>
              <Text style={{ color: palette.muted, fontSize: 10, lineHeight: 14 }}>{stat.label}</Text>
            </Card>
          ))}
        </View>

        {notice ? <Text style={{ color: palette.green, fontSize: 12, lineHeight: 18 }}>{notice}</Text> : null}
      </Screen>

      <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modal, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: palette.text }]}>{t(language, 'checkIn')}</Text>
            <Text style={{ color: palette.muted, lineHeight: 20, fontSize: 13 }}>{selected?.daily_action}</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={t(language, 'notePrompt')}
              placeholderTextColor={palette.mutedSoft}
              multiline
              maxLength={160}
              style={[styles.noteInput, { backgroundColor: palette.background, borderColor: palette.border, color: palette.text }]}
            />
            <PrimaryButton title={t(language, 'saveCheckin')} loading={saving} onPress={saveCheckin} />
            <Pressable onPress={() => setSelected(null)} style={{ alignItems: 'center', padding: 10 }}>
              <Text style={{ color: palette.muted, fontWeight: '700' }}>{t(language, 'cancel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 18 },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '900', letterSpacing: -1.2 },
  subtitle: { fontSize: 14, lineHeight: 21 },
  brandMark: { width: 48, height: 48, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 230, borderRadius: 25, overflow: 'hidden', padding: 22, justifyContent: 'flex-end', gap: 9 },
  heroTitle: { color: '#FFFFFF', fontSize: 25, lineHeight: 30, fontWeight: '900', letterSpacing: -0.7, maxWidth: 290 },
  heroCopy: { color: '#F3EFFF', fontSize: 13, lineHeight: 19, maxWidth: 290 },
  heroLink: { marginTop: 7, minHeight: 44, borderRadius: 14, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'flex-start', minWidth: 145 },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  challengeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  category: { fontSize: 10, fontWeight: '900', letterSpacing: 1.3 },
  privatePill: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: { flex: 1, padding: 13, minHeight: 112, justifyContent: 'space-between', gap: 6 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(3,2,7,0.7)' },
  modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 28, gap: 15 },
  modalHandle: { width: 42, height: 4, borderRadius: 4, alignSelf: 'center', backgroundColor: '#746A83', marginBottom: 7 },
  modalTitle: { fontSize: 24, fontWeight: '900' },
  noteInput: { minHeight: 88, borderRadius: 15, borderWidth: 1, padding: 14, textAlignVertical: 'top', fontSize: 14 },
});
