import type { PropsWithChildren, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTheme } from '../design/tokens';
import { usePreferences } from '../state/PreferencesProvider';

export function Screen({ children, contentStyle }: PropsWithChildren<{ contentStyle?: StyleProp<ViewStyle> }>) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 34 }, contentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }, style]}>
      {children}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  secondary = false,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: secondary ? palette.surfaceRaised : palette.accent,
          borderColor: secondary ? palette.border : palette.accent,
          opacity: disabled ? 0.48 : pressed ? 0.84 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? palette.text : palette.background} />
      ) : (
        <>
          {icon}
          <Text style={{ color: secondary ? palette.text : palette.background, fontSize: 15, fontWeight: '800' }}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Eyebrow({ children }: PropsWithChildren) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return <Text style={{ color: palette.accentText, fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }}>{children}</Text>;
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  multiline,
  keyboardType,
  autoCapitalize = 'sentences',
  maxLength,
  right,
  style,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  right?: ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 }}>{label.toUpperCase()}</Text>
      <View style={[styles.inputWrap, { backgroundColor: palette.background, borderColor: palette.border }]}>
        <Text
          // Keep the label visible to VoiceOver while the native input stays editable.
          accessible={false}
          style={{ display: 'none' }}
        />
        <View style={{ flex: 1 }}>
          <TextInputNative
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={palette.mutedSoft}
            secureTextEntry={secureTextEntry}
            multiline={multiline}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            accessibilityLabel={label}
            maxLength={maxLength}
            selectionColor={palette.accent}
            style={[
              styles.input,
              { color: palette.text, minHeight: multiline ? 86 : 50, textAlignVertical: multiline ? 'top' : 'center' },
              style,
            ]}
          />
        </View>
        {right}
      </View>
    </View>
  );
}

// Kept as a local alias to make Field's implementation easy to restyle centrally.
import { TextInput as TextInputNative } from 'react-native';

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <Text style={{ color: palette.text, fontSize: 19, fontWeight: '900', letterSpacing: -0.5 }}>{title}</Text>
      {action}
    </View>
  );
}

export function LoadingState({ label }: { label: string }) {
  const { theme } = usePreferences();
  const palette = getTheme(theme);
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, backgroundColor: palette.background, padding: 28 }}>
      <ActivityIndicator color={palette.accent} size="large" />
      <Text style={{ color: palette.muted, fontSize: 14 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 22, paddingTop: 16, gap: 20 },
  card: { borderWidth: 1, borderRadius: 24, padding: 18, gap: 12 },
  button: {
    minHeight: 54, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 15,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10,
    borderWidth: 1,
  },
  inputWrap: {
    borderWidth: 1, borderRadius: 16, paddingHorizontal: 15, minHeight: 54,
    flexDirection: 'row', alignItems: 'center',
  },
  input: { fontSize: 15, paddingVertical: 12 },
});
