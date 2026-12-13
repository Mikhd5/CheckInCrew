import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import type { Language } from '../design/i18n';
import type { ThemeId } from '../design/tokens';

const STORAGE_KEY = 'checkincrew.native.preferences.v1';

type Preferences = {
  language: Language;
  theme: ThemeId;
  reduceMotion: boolean;
  setupComplete: boolean;
  weeklyGoal: number;
};

type PreferencesContextValue = Preferences & {
  isLoading: boolean;
  setLanguage: (language: Language) => Promise<void>;
  setTheme: (theme: ThemeId) => Promise<void>;
  setReduceMotion: (value: boolean) => Promise<void>;
  setWeeklyGoal: (value: number) => Promise<void>;
  completeSetup: () => Promise<void>;
};

const defaults: Preferences = {
  language: 'uk',
  theme: 'midnight',
  reduceMotion: false,
  setupComplete: false,
  weeklyGoal: 4,
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const saved = JSON.parse(raw) as Partial<Preferences>;
          setPreferences({ ...defaults, ...saved });
        }
      })
      .catch((error) => console.warn('Could not load preferences:', error))
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback(async (patch: Partial<Preferences>) => {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, [preferences]);

  const setLanguage = useCallback((language: Language) => update({ language }), [update]);
  const setTheme = useCallback((theme: ThemeId) => update({ theme }), [update]);
  const setReduceMotion = useCallback((reduceMotion: boolean) => update({ reduceMotion }), [update]);
  const setWeeklyGoal = useCallback((weeklyGoal: number) => update({ weeklyGoal }), [update]);
  const completeSetup = useCallback(() => update({ setupComplete: true }), [update]);

  const value = useMemo(
    () => ({
      ...preferences,
      isLoading,
      setLanguage,
      setTheme,
      setReduceMotion,
      setWeeklyGoal,
      completeSetup,
    }),
    [preferences, isLoading, setLanguage, setTheme, setReduceMotion, setWeeklyGoal, completeSetup],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider');
  return value;
}
