import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Screen, Field, PrimaryButton, Eyebrow } from '../src/components/Screen';
import { BrandLogo } from '../src/components/BrandLogo';
import { t } from '../src/design/i18n';
import { getTheme } from '../src/design/tokens';
import { getLocalTimeZone, supabase } from '../src/lib/supabase';
import { useAuth } from '../src/state/AuthProvider';
import { usePreferences } from '../src/state/PreferencesProvider';

WebBrowser.maybeCompleteAuthSession();

type AuthMode = 'signIn' | 'signUp' | 'reset' | 'update';

export default function AuthScreen() {
  const { language, theme } = usePreferences();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ recovery?: string }>();
  const palette = getTheme(theme);
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.recovery === '1') setMode('update');
  }, [params.recovery]);

  useEffect(() => {
    if (session && mode !== 'update' && params.recovery !== '1') router.replace('/(tabs)/today');
  }, [session, mode]);

  const submit = async () => {
    setMessage('');
    setError('');
    if (mode !== 'update' && !email.trim()) return setError(t(language, 'emailRequired'));
    if (mode !== 'reset' && !password) return setError(t(language, 'passwordRequired'));
    if (mode === 'signUp' && !name.trim()) return setError(t(language, 'nameRequired'));
    if ((mode === 'signUp' || mode === 'update') && password.length < 8) return setError(t(language, 'passwordShort'));

    setBusy(true);
    try {
      if (mode === 'signIn') {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (authError) throw authError;
        router.replace('/(tabs)/today');
      } else if (mode === 'signUp') {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              display_name: name.trim(),
              timezone: getLocalTimeZone(),
            },
          },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace('/(tabs)/today');
        } else {
          setMessage(t(language, 'checkEmail'));
          setMode('signIn');
        }
      } else if (mode === 'reset') {
        const redirectTo = Linking.createURL('auth/callback', { queryParams: { recovery: '1' } });
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
        if (authError) throw authError;
        setMessage(t(language, 'resetSent'));
        setMode('signIn');
      } else {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage(t(language, 'passwordUpdated'));
        setPassword('');
        router.replace('/(tabs)/today');
      }
    } catch (requestError) {
      const text = requestError instanceof Error ? requestError.message : '';
      setError(text || t(language, 'authError'));
    } finally {
      setBusy(false);
    }
  };

  const oauth = async (provider: 'google' | 'apple' | 'facebook') => {
    setMessage('');
    setError('');
    setBusy(true);
    try {
      // Expo Go uses an exp:// callback while a standalone app uses checkincrew://.
      // Add the callback shown by Linking.createURL to Supabase Auth > URL Configuration.
      const redirectTo = Linking.createURL('auth/callback');
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (oauthError) throw oauthError;
      if (!data.url) throw new Error(t(language, 'providerError'));

      const browserResult = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (browserResult.type !== 'success') return;

      const parsed = Linking.parse(browserResult.url);
      const query = parsed.queryParams || {};
      const code = typeof query.code === 'string' ? query.code : null;
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) throw exchangeError;
      } else {
        const fragment = browserResult.url.split('#')[1] || '';
        const tokenParams = new URLSearchParams(fragment);
        const accessToken = tokenParams.get('access_token');
        const refreshToken = tokenParams.get('refresh_token');
        if (!accessToken || !refreshToken) throw new Error(t(language, 'providerError'));
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError) throw sessionError;
      }
      router.replace('/(tabs)/today');
    } catch (requestError) {
      const text = requestError instanceof Error ? requestError.message : '';
      setError(text || t(language, 'providerError'));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'signUp'
    ? t(language, 'createAccountTitle')
    : mode === 'reset'
      ? t(language, 'resetPassword')
      : mode === 'update'
        ? t(language, 'newPassword')
        : t(language, 'signInTitle');
  const copy = mode === 'signUp'
    ? t(language, 'signUpCopy')
    : mode === 'update'
      ? t(language, 'passwordResetCopy')
      : t(language, 'signInCopy');

  return (
    <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: 20, paddingBottom: 34 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ gap: 26 }}>
        <View style={styles.brandRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <BrandLogo size={70} />
            <Text style={{ color: palette.text, fontSize: 19, fontWeight: '900', letterSpacing: -0.6 }}>CheckInCrew</Text>
          </View>
          <Pressable onPress={() => router.push('/language')} style={{ marginLeft: 'auto', padding: 9 }}>
            <Ionicons name="language-outline" size={20} color={palette.muted} />
          </Pressable>
        </View>

        <View style={{ gap: 11 }}>
          <Eyebrow>{t(language, 'welcomeEyebrow')}</Eyebrow>
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: palette.muted }]}>{copy}</Text>
        </View>

        {mode !== 'reset' && mode !== 'update' && (
          <View style={{ gap: 10 }}>
            <PrimaryButton
              title={t(language, 'continueGoogle')}
              secondary
              disabled={busy}
              onPress={() => oauth('google')}
              icon={<Ionicons name="logo-google" size={18} color={palette.text} />}
            />
            <View style={styles.socialRow}>
              <Pressable
                disabled={busy}
                onPress={() => oauth('apple')}
                style={[styles.socialButton, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Ionicons name="logo-apple" size={19} color={palette.text} />
                <Text style={{ color: palette.text, fontWeight: '800', fontSize: 13 }}>Apple</Text>
              </Pressable>
              <Pressable
                disabled={busy}
                onPress={() => oauth('facebook')}
                style={[styles.socialButton, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Ionicons name="logo-facebook" size={19} color={palette.text} />
                <Text style={{ color: palette.text, fontWeight: '800', fontSize: 13 }}>Facebook</Text>
              </Pressable>
            </View>
            <View style={styles.dividerRow}>
              <View style={[styles.divider, { backgroundColor: palette.border }]} />
              <Text style={{ color: palette.mutedSoft, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 }}>{t(language, 'orContinue')}</Text>
              <View style={[styles.divider, { backgroundColor: palette.border }]} />
            </View>
          </View>
        )}

        <View style={{ gap: 14 }}>
          {mode === 'signUp' && (
            <Field label={t(language, 'yourName')} value={name} onChangeText={setName} placeholder="Alex" autoCapitalize="words" />
          )}
{mode !== 'update' && <Field label={t(language, 'email')} value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />}
          {mode !== 'reset' && (
            <Field
              label={mode === 'update' ? t(language, 'newPassword') : t(language, 'password')}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              right={
                <Pressable onPress={() => setShowPassword((value) => !value)} hitSlop={10}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} color={palette.muted} />
                </Pressable>
              }
            />
          )}
          {(mode === 'signUp' || mode === 'update') && <Text style={{ color: palette.mutedSoft, fontSize: 11 }}>{t(language, 'passwordHint')}</Text>}
          {mode === 'signIn' && (
            <Pressable onPress={() => { setError(''); setMessage(''); setMode('reset'); }} style={{ alignSelf: 'flex-end' }}>
              <Text style={{ color: palette.accentText, fontSize: 12, fontWeight: '800' }}>{t(language, 'forgotPassword')}</Text>
            </Pressable>
          )}
          {Boolean(error) && <Text style={{ color: '#FF8294', fontSize: 12, lineHeight: 18 }}>{error}</Text>}
          {Boolean(message) && <Text style={{ color: palette.green, fontSize: 12, lineHeight: 18 }}>{message}</Text>}
          <PrimaryButton title={mode === 'reset' ? t(language, 'resetPassword') : mode === 'update' ? t(language, 'updatePassword') : mode === 'signUp' ? t(language, 'createAccount') : t(language, 'signIn')} loading={busy} onPress={submit} />
        </View>

        {mode === 'reset' || mode === 'update' ? (
          <Pressable onPress={() => { setError(''); setMessage(''); setMode('signIn'); }} style={{ alignItems: 'center', paddingVertical: 5 }}>
            <Text style={{ color: palette.accentText, fontSize: 13, fontWeight: '900' }}>{t(language, 'backToSignIn')}</Text>
          </Pressable>
        ) : (
          <View style={styles.footerRow}>
            <Text style={{ color: palette.muted, fontSize: 13 }}>
              {mode === 'signUp' ? t(language, 'haveAccount') : t(language, 'noAccount')}
            </Text>
            <Pressable
              onPress={() => {
                setError('');
                setMessage('');
                setMode(mode === 'signUp' ? 'signIn' : 'signUp');
              }}
            >
              <Text style={{ color: palette.accentText, fontSize: 13, fontWeight: '900' }}>
                {mode === 'signUp' ? t(language, 'signIn') : t(language, 'createAccount')}
              </Text>
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  title: { fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -1.4 },
  subtitle: { fontSize: 14, lineHeight: 22, maxWidth: 330 },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialButton: { flex: 1, minHeight: 52, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  divider: { height: 1, flex: 1 },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingTop: 3 },
});
