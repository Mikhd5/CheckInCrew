import { Redirect } from 'expo-router';
import { LoadingState } from '../src/components/Screen';
import { useAuth } from '../src/state/AuthProvider';
import { usePreferences } from '../src/state/PreferencesProvider';
import { t } from '../src/design/i18n';

export default function IndexScreen() {
  const { session, isLoading: authLoading } = useAuth();
  const { language, setupComplete, isLoading: preferencesLoading } = usePreferences();

  if (authLoading || preferencesLoading) {
    return <LoadingState label={t(language, 'loading')} />;
  }

  if (!setupComplete) return <Redirect href="/language" />;
  if (!session) return <Redirect href="/auth" />;
  return <Redirect href="/(tabs)/today" />;
}
