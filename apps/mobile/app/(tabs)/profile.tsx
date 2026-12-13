import { useCallback, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Field, PrimaryButton, Eyebrow } from '../../src/components/Screen';
import { t } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/state/AuthProvider';
import { usePreferences } from '../../src/state/PreferencesProvider';

type Profile = { id: string; display_name: string; username: string; bio: string; avatar_url: string | null };

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkinCount, setCheckinCount] = useState(0);
  const [challengeCount, setChallengeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editVisible, setEditVisible] = useState(false);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setMessage('');
    try {
      const [profileResult, checkinsResult, membershipsResult] = await Promise.all([
        supabase.from('profiles').select('id,display_name,username,bio,avatar_url').eq('id', user.id).maybeSingle(),
        supabase.from('checkins').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('challenge_members').select('challenge_id').eq('user_id', user.id).is('left_at', null),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (checkinsResult.error) throw checkinsResult.error;
      if (membershipsResult.error) throw membershipsResult.error;
      setProfile(profileResult.data as Profile | null);
      setCheckinCount(checkinsResult.count || 0);
      setChallengeCount(new Set((membershipsResult.data || []).map((row) => row.challenge_id)).size);
      setName(profileResult.data?.display_name || '');
      setBio(profileResult.data?.bio || '');
    } catch (error) {
      console.warn('Profile data could not be loaded:', error);
      setMessage(t(language, 'databaseMissing'));
    } finally {
      setLoading(false);
    }
  }, [user, language]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const saveProfile = async () => {
    if (!user || !name.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.from('profiles')
        .update({ display_name: name.trim(), bio: bio.trim() })
        .eq('id', user.id);
      if (error) throw error;
      setEditVisible(false);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t(language, 'authError'));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await signOut();
      router.replace('/auth');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t(language, 'authError'));
    }
  };

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'CheckInCrew';
  const initials = displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <>
      <Screen>
        <View style={styles.top}>
          <View style={{ flex: 1, gap: 7 }}>
            <Eyebrow>YOUR JOURNEY</Eyebrow>
            <Text style={[styles.title, { color: palette.text }]}>{t(language, 'profileTitle')}</Text>
          </View>
          <Pressable onPress={() => router.push('/settings')} style={[styles.settingsButton, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Ionicons name="settings-outline" size={20} color={palette.accentText} />
          </Pressable>
        </View>

        <Card style={{ padding: 20 }}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
              {profile?.avatar_url
                ? <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
                : <Text style={{ color: palette.accentText, fontSize: 21, fontWeight: '900' }}>{initials || 'CC'}</Text>}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: palette.text, fontSize: 20, fontWeight: '900' }}>{displayName}</Text>
              <Text style={{ color: palette.muted, fontSize: 12 }}>@{profile?.username || 'member'}</Text>
            </View>
          </View>
          <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>{profile?.bio || t(language, 'profileTitle')}</Text>
          <PrimaryButton title={t(language, 'editProfile')} secondary onPress={() => setEditVisible(true)} icon={<Ionicons name="create-outline" color={palette.text} size={17} />} />
        </Card>

        <View style={{ gap: 12 }}>
          <Text style={{ color: palette.text, fontSize: 17, fontWeight: '900' }}>{t(language, 'yourChallenges')}</Text>
          <View style={styles.stats}>
            <Card style={styles.stat}>
              <Ionicons name="trophy-outline" color={palette.accent} size={18} />
              <Text style={{ color: palette.text, fontSize: 24, fontWeight: '900' }}>{loading ? '—' : challengeCount}</Text>
              <Text style={{ color: palette.muted, fontSize: 10 }}>{t(language, 'createTab')}</Text>
            </Card>
            <Card style={styles.stat}>
              <Ionicons name="checkmark-done-outline" color={palette.accent} size={18} />
              <Text style={{ color: palette.text, fontSize: 24, fontWeight: '900' }}>{loading ? '—' : checkinCount}</Text>
              <Text style={{ color: palette.muted, fontSize: 10 }}>{t(language, 'totalCheckins')}</Text>
            </Card>
          </View>
        </View>

        <Card style={{ padding: 16, gap: 4 }}>
          <Pressable onPress={() => router.push('/settings')} style={styles.menuRow}>
            <View style={styles.menuLabel}>
              <Ionicons name="options-outline" color={palette.accentText} size={19} />
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '800' }}>{t(language, 'settings')}</Text>
            </View>
            <Ionicons name="chevron-forward" color={palette.mutedSoft} size={18} />
          </Pressable>
          <View style={[styles.divider, { backgroundColor: palette.border }]} />
          <Pressable onPress={logout} style={styles.menuRow}>
            <View style={styles.menuLabel}>
              <Ionicons name="log-out-outline" color="#FF8799" size={19} />
              <Text style={{ color: '#FF8799', fontSize: 14, fontWeight: '800' }}>{t(language, 'signOut')}</Text>
            </View>
            <Ionicons name="chevron-forward" color={palette.mutedSoft} size={18} />
          </Pressable>
        </Card>

        {message ? <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 18 }}>{message}</Text> : null}
      </Screen>

      <Modal visible={editVisible} transparent animationType="slide" onRequestClose={() => setEditVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modal, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.modalHandle} />
            <Text style={{ color: palette.text, fontSize: 22, fontWeight: '900' }}>{t(language, 'editProfile')}</Text>
            <Field label={t(language, 'displayName')} value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <Field label={t(language, 'bio')} value={bio} onChangeText={setBio} placeholder="A short line about you" multiline />
            <PrimaryButton title={t(language, 'save')} onPress={saveProfile} loading={busy} disabled={!name.trim()} />
            <Pressable onPress={() => setEditVisible(false)} style={{ alignItems: 'center', padding: 9 }}>
              <Text style={{ color: palette.muted, fontWeight: '700' }}>{t(language, 'cancel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 29, lineHeight: 35, fontWeight: '900', letterSpacing: -1 },
  settingsButton: { width: 46, height: 46, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 65, height: 65, borderRadius: 22, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, minHeight: 108, gap: 7, justifyContent: 'space-between', padding: 14 },
  menuRow: { minHeight: 49, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  menuLabel: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  divider: { height: 1 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(3,2,7,0.72)' },
  modal: { borderWidth: 1, borderBottomWidth: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 30, gap: 15 },
  modalHandle: { width: 42, height: 4, borderRadius: 4, alignSelf: 'center', backgroundColor: '#746A83', marginBottom: 5 },
});
