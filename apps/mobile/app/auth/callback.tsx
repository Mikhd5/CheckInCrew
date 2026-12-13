import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, PrimaryButton } from '../../src/components/Screen';
import { usePreferences } from '../../src/state/PreferencesProvider';
import { t } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { supabase } from '../../src/lib/supabase';
import { Text, View } from 'react-native';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{
    code?: string;
    recovery?: string;
    access_token?: string;
    refresh_token?: string;
  }>();
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;
    const finish = async () => {
      try {
        if (typeof params.code === 'string' && params.code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(params.code);
          if (exchangeError) throw exchangeError;
        } else if (typeof params.access_token === 'string' && typeof params.refresh_token === 'string') {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
          if (sessionError) throw sessionError;
        } else {
          throw new Error(t(language, 'authError'));
        }

        if (active) {
          if (params.recovery === '1') {
            router.replace({ pathname: '/auth', params: { recovery: '1' } });
          } else {
            router.replace('/auth');
          }
        }
      } catch (requestError) {
        if (active) {
          const text = requestError instanceof Error ? requestError.message : '';
          setError(text || t(language, 'authError'));
        }
      } finally {
        if (active) setBusy(false);
      }
    };
    void finish();
    return () => { active = false; };
  }, [params.code, params.recovery, params.access_token, params.refresh_token, language]);

  return (
    <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Text style={{ color: palette.text, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>CheckInCrew</Text>
        <Text style={{ color: palette.muted, textAlign: 'center', lineHeight: 21 }}>
          {busy ? t(language, 'authLinkLoading') : error || t(language, 'authError')}
        </Text>
        {error ? <PrimaryButton title={t(language, 'backToSignIn')} onPress={() => router.replace('/auth')} /> : null}
      </View>
    </Screen>
  );
}
