import { useCallback, useState } from 'react';
import { Image, Modal, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, PrimaryButton, Eyebrow } from '../../src/components/Screen';
import { t } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { getLocalDate, getLocalTimeZone, supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/state/AuthProvider';
import { usePreferences } from '../../src/state/PreferencesProvider';

type Member = {
  id: string;
  display_name: string;
  username: string;
  avatar_url: string | null;
  sharedChallengeIds: string[];
};

type Invite = { id: string; title: string; invite_code: string };

export default function CrewScreen() {
  const { user } = useAuth();
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [cheered, setCheered] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [busyMember, setBusyMember] = useState('');
  const [joinVisible, setJoinVisible] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [timezone, setTimezone] = useState(getLocalTimeZone());

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setMessage('');
    try {
      const [ownMemberships, ownProfile] = await Promise.all([
        supabase.from('challenge_members')
          .select('challenge_id')
          .eq('user_id', user.id)
          .is('left_at', null),
        supabase.from('profiles').select('timezone').eq('id', user.id).maybeSingle(),
      ]);
      if (ownMemberships.error) throw ownMemberships.error;
      if (ownProfile.error) throw ownProfile.error;
      const currentTimezone = ownProfile.data?.timezone || getLocalTimeZone();
      setTimezone(currentTimezone);

      const challengeIds = Array.from(new Set((ownMemberships.data || []).map((row) => row.challenge_id)));
      if (challengeIds.length === 0) {
        setMembers([]);
        setInvites([]);
        setCheered([]);
        return;
      }

      const [allMemberships, profiles, ownChallenges, todayKudos] = await Promise.all([
        supabase.from('challenge_members')
          .select('challenge_id,user_id')
          .in('challenge_id', challengeIds)
          .is('left_at', null),
        supabase.from('profiles')
          .select('id,display_name,username,avatar_url')
          .limit(100),
        supabase.from('challenges')
          .select('id,title,invite_code')
          .in('id', challengeIds)
          .eq('status', 'active'),
        supabase.from('kudos')
          .select('to_user_id')
          .eq('from_user_id', user.id)
          .eq('local_date', getLocalDate(currentTimezone))
          .in('challenge_id', challengeIds),
      ]);

      if (allMemberships.error) throw allMemberships.error;
      if (profiles.error) throw profiles.error;
      if (ownChallenges.error) throw ownChallenges.error;
      if (todayKudos.error) throw todayKudos.error;

      const profileMap = new Map((profiles.data || []).map((profile) => [profile.id, profile]));
      const sharedIds = new Map<string, string[]>();
      (allMemberships.data || []).forEach((row) => {
        if (row.user_id === user.id) return;
        const current = sharedIds.get(row.user_id) || [];
        current.push(row.challenge_id);
        sharedIds.set(row.user_id, current);
      });

      const nextMembers: Member[] = [];
      sharedIds.forEach((sharedChallengeIds, id) => {
        const profile = profileMap.get(id);
        if (!profile) return;
        nextMembers.push({
          id,
          display_name: profile.display_name,
          username: profile.username,
          avatar_url: profile.avatar_url,
          sharedChallengeIds,
        });
      });

      setMembers(nextMembers);
      setInvites((ownChallenges.data || []) as Invite[]);
      setCheered(Array.from(new Set((todayKudos.data || []).map((row) => row.to_user_id))));
    } catch (error) {
      console.warn('Crew could not be loaded:', error);
      setMessage(t(language, 'databaseMissing'));
    } finally {
      setLoading(false);
    }
  }, [user, language]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const sendCheer = async (member: Member) => {
    if (!user || cheered.includes(member.id)) return;
    const challengeId = member.sharedChallengeIds[0];
    if (!challengeId) return;
    setBusyMember(member.id);
    setMessage('');
    try {
      const { error } = await supabase.from('kudos').insert({
        challenge_id: challengeId,
        from_user_id: user.id,
        to_user_id: member.id,
        local_date: getLocalDate(timezone),
      });
      if (error) {
        if (error.code === '23505') throw new Error(t(language, 'cheerAlready'));
        throw error;
      }
      setCheered((current) => [...current, member.id]);
      setMessage(t(language, 'cheerSent'));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t(language, 'authError'));
    } finally {
      setBusyMember('');
    }
  };

  const shareInvite = async (invite: Invite) => {
    try {
      await Share.share({
        message: 'Join my private CheckInCrew challenge "' + invite.title + '". Open CheckInCrew and enter this invitation code: ' + invite.invite_code,
      });
    } catch (error) {
      console.warn('Invite share was cancelled or failed:', error);
    }
  };

  const joinChallenge = async () => {
    if (!inviteCode.trim()) return;
    setJoining(true);
    setMessage('');
    try {
      const { error } = await supabase.rpc('join_challenge', { invite_code_input: inviteCode.trim() });
      if (error) throw error;
      setJoinVisible(false);
      setInviteCode('');
      setMessage(t(language, 'joinSuccess'));
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t(language, 'authError'));
    } finally {
      setJoining(false);
    }
  };

  return (
    <>
      <Screen>
        <View style={{ gap: 8 }}>
          <Eyebrow>BETTER, TOGETHER</Eyebrow>
          <Text style={[styles.title, { color: palette.text }]}>{t(language, 'crewTitle')}</Text>
          <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 21 }}>{t(language, 'crewSubtitle')}</Text>
        </View>

        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <PrimaryButton title={t(language, 'joinWithCode')} secondary onPress={() => setJoinVisible(true)} icon={<Ionicons name="enter-outline" size={17} color={palette.text} />} />
          </View>
          {invites.length > 0 && (
            <Pressable
              onPress={() => shareInvite(invites[0])}
              style={[styles.shareButton, { backgroundColor: palette.accentSoft, borderColor: palette.border }]}
            >
              <Ionicons name="share-outline" size={19} color={palette.accentText} />
            </Pressable>
          )}
        </View>

        <View style={{ gap: 12 }}>
          <Text style={{ color: palette.text, fontSize: 17, fontWeight: '900' }}>{t(language, 'crewTab')}</Text>
          {loading ? (
            <Card><Text style={{ color: palette.muted }}>{t(language, 'loading')}</Text></Card>
          ) : members.length === 0 ? (
            <Card style={{ padding: 21 }}>
              <View style={[styles.emptyIcon, { backgroundColor: palette.accentSoft }]}>
                <Ionicons name="people-outline" size={25} color={palette.accentText} />
              </View>
              <Text style={{ color: palette.text, fontSize: 19, fontWeight: '900' }}>{t(language, 'crewEmptyTitle')}</Text>
              <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>{t(language, 'crewEmptyCopy')}</Text>
              <PrimaryButton title={t(language, 'createChallenge')} onPress={() => router.push('/(tabs)/create')} />
            </Card>
          ) : (
            members.map((member) => {
              const alreadyCheered = cheered.includes(member.id);
              const initials = member.display_name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
              return (
                <Card key={member.id} style={styles.memberCard}>
                  <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
                    {member.avatar_url
                      ? <Image source={{ uri: member.avatar_url }} style={styles.avatarImage} />
                      : <Text style={{ color: palette.accentText, fontSize: 13, fontWeight: '900' }}>{initials || 'CC'}</Text>}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: palette.text, fontSize: 14, fontWeight: '900' }}>{member.display_name}</Text>
                    <Text style={{ color: palette.muted, fontSize: 11 }}>@{member.username}</Text>
                  </View>
                  <Pressable
                    disabled={alreadyCheered || busyMember === member.id}
                    onPress={() => sendCheer(member)}
                    style={[
                      styles.cheerButton,
                      { backgroundColor: alreadyCheered ? palette.surfaceRaised : palette.accentSoft, borderColor: palette.border, opacity: busyMember === member.id ? 0.5 : 1 },
                    ]}
                  >
                    <Ionicons name={alreadyCheered ? 'heart' : 'heart-outline'} color={palette.accentText} size={16} />
                    <Text style={{ color: palette.accentText, fontSize: 10, fontWeight: '900' }}>{alreadyCheered ? t(language, 'cheerDone') : t(language, 'cheer')}</Text>
                  </Pressable>
                </Card>
              );
            })
          )}
        </View>

        {invites.length > 0 && (
          <View style={{ gap: 11 }}>
            <Text style={{ color: palette.text, fontSize: 17, fontWeight: '900' }}>{t(language, 'share')}</Text>
            {invites.map((invite) => (
              <Pressable key={invite.id} onPress={() => shareInvite(invite)} style={[styles.inviteRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: palette.text, fontSize: 13, fontWeight: '800' }}>{invite.title}</Text>
                  <Text style={{ color: palette.muted, fontSize: 11 }}>{invite.invite_code}</Text>
                </View>
                <Ionicons name="share-outline" color={palette.accentText} size={19} />
              </Pressable>
            ))}
          </View>
        )}

        {message ? <Text style={{ color: message === t(language, 'cheerSent') ? palette.green : palette.muted, fontSize: 12, lineHeight: 18 }}>{message}</Text> : null}
      </Screen>

      <Modal visible={joinVisible} transparent animationType="fade" onRequestClose={() => setJoinVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modal, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={{ color: palette.text, fontSize: 21, fontWeight: '900' }}>{t(language, 'joinWithCode')}</Text>
            <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>{t(language, 'inviteCode')}</Text>
            <TextInput
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="ABC123"
              placeholderTextColor={palette.mutedSoft}
              style={[styles.codeInput, { backgroundColor: palette.background, borderColor: palette.border, color: palette.text }]}
            />
            <PrimaryButton title={t(language, 'join')} onPress={joinChallenge} loading={joining} disabled={!inviteCode.trim()} />
            <Pressable onPress={() => setJoinVisible(false)} style={{ alignItems: 'center', padding: 8 }}>
              <Text style={{ color: palette.muted, fontWeight: '700' }}>{t(language, 'cancel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1.1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  shareButton: { width: 54, height: 54, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emptyIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  memberCard: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13 },
  avatar: { width: 45, height: 45, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%' },
  cheerButton: { minHeight: 38, borderRadius: 12, borderWidth: 1, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5 },
  inviteRow: { minHeight: 60, borderWidth: 1, borderRadius: 16, paddingHorizontal: 15, paddingVertical: 11, flexDirection: 'row', alignItems: 'center' },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: 22, backgroundColor: 'rgba(3,2,7,0.72)' },
  modal: { borderWidth: 1, borderRadius: 24, padding: 21, gap: 14 },
  codeInput: { minHeight: 54, borderWidth: 1, borderRadius: 14, paddingHorizontal: 15, fontSize: 16, letterSpacing: 1.5 },
});
