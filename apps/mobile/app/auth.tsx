import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { colors, radius } from "../src/design/tokens";
import { isSupabaseConfigured, supabase } from "../src/lib/supabase";

WebBrowser.maybeCompleteAuthSession();
type Mode = "signin" | "signup" | "recovery" | "update-password";

export default function AuthScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<Mode>(params.mode === "update-password" ? "update-password" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") router.replace("/(tabs)");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const notice = (value: string, isError = false) => { setMessage(value); setError(isError); };
  const submit = async () => {
    if (!supabase) { notice("Add the Supabase project values to apps/mobile/.env to enable sign in.", true); return; }
    const cleanEmail = email.trim().toLowerCase();
    if (mode !== "update-password" && (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))) { notice("Enter a valid email address.", true); return; }
    if (mode !== "recovery" && password.length < 8) { notice("Your password must be at least 8 characters.", true); return; }
    if (mode === "signup" && displayName.trim().length < 2) { notice("Add your name so your crew knows it is you.", true); return; }
    setBusy(true); notice("");
    try {
      if (mode === "update-password") {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        notice("Your password has been updated.");
        router.replace("/(tabs)");
      } else if (mode === "signin") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (authError) throw authError;
        router.replace("/(tabs)");
      } else if (mode === "signup") {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
        const { data, error: authError } = await supabase.auth.signUp({ email: cleanEmail, password, options: { data: { display_name: displayName.trim(), timezone }, emailRedirectTo: Linking.createURL("callback") } });
        if (authError) throw authError;
        if (data.session) router.replace("/(tabs)");
        else notice("Check your inbox to confirm your email, then come back to sign in.");
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo: Linking.createURL("callback", { queryParams: { flow: "recovery" } }) });
        if (authError) throw authError;
        notice("If an account exists for this email, a password reset link is on its way.");
      }
    } catch (e) { notice(e instanceof Error ? e.message : "Something went wrong. Please try again.", true); }
    finally { setBusy(false); }
  };

  const social = async (provider: "google" | "apple" | "facebook") => {
    if (!supabase) { notice("Add the Supabase project values to apps/mobile/.env to enable sign in.", true); return; }
    setBusy(true); notice("");
    try {
      const redirectTo = Linking.createURL("callback");
      const { data, error: authError } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
      if (authError) throw authError;
      if (!data.url) throw new Error("The sign-in provider did not return an authorization URL.");
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === "success" && result.url) {
        const parsed = Linking.parse(result.url);
        const code = typeof parsed.queryParams?.code === "string" ? parsed.queryParams.code : null;
        if (!code) throw new Error("Sign-in could not be completed. Please try again.");
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) throw exchangeError;
        router.replace("/(tabs)");
      }
    } catch (e) { notice(e instanceof Error ? e.message : "Social sign-in failed. Check this provider in Supabase.", true); }
    finally { setBusy(false); }
  };

  return <SafeAreaView style={s.safe}><KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()} style={s.back}><Ionicons name="chevron-back" size={20} color={colors.text}/><Text style={s.backText}>Back</Text></Pressable>
      <View style={s.heading}><View style={s.brandMark}><Text style={s.brandLetters}>cc</Text></View><Text style={s.eyebrow}>YOUR PEOPLE. YOUR PACE.</Text><Text style={s.title}>{mode === "signin" ? "Good to see you." : mode === "signup" ? "Let's get you started." : mode === "update-password" ? "Choose a new password." : "Let's get you back in."}</Text><Text style={s.subtitle}>{mode === "signin" ? "Sign in and pick up where your crew left off." : mode === "signup" ? "Create your account. Your next small win starts here." : mode === "update-password" ? "Choose a password you have not used before." : "We'll send you a secure link to reset your password."}</Text></View>
      <View style={s.form}>
        {mode !== "recovery" && mode !== "update-password" && <View style={s.tabs}><Pressable onPress={() => { setMode("signin"); notice(""); }} style={[s.tab, mode === "signin" && s.activeTab]}><Text style={[s.tabText, mode === "signin" && s.activeTabText]}>Sign in</Text></Pressable><Pressable onPress={() => { setMode("signup"); notice(""); }} style={[s.tab, mode === "signup" && s.activeTab]}><Text style={[s.tabText, mode === "signup" && s.activeTabText]}>Create account</Text></Pressable></View>}
        {mode === "signup" && <><Text style={s.label}>YOUR NAME</Text><TextInput value={displayName} onChangeText={setDisplayName} placeholder="How should we call you?" placeholderTextColor="#777080" autoCapitalize="words" returnKeyType="next" style={s.input}/></>}
        {mode !== "update-password" && <><Text style={s.label}>EMAIL ADDRESS</Text><TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#777080" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" returnKeyType="next" style={s.input}/></>}
        {mode !== "recovery" && <><Text style={s.label}>PASSWORD</Text><View style={s.passwordField}><TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" placeholderTextColor="#777080" secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={mode === "signin" ? "current-password" : "new-password"} textContentType={mode === "signin" ? "password" : "newPassword"} returnKeyType="go" onSubmitEditing={submit} style={s.passwordInput}/><Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={12}><Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted}/></Pressable></View>{mode === "signin" && <Pressable onPress={() => { setMode("recovery"); notice(""); }} style={s.forgot}><Text style={s.forgotText}>Forgot password?</Text></Pressable>}{mode === "update-password" && <Text style={s.helper}>At least 8 characters. Choose a new password.</Text>}</>}
        {message ? <View style={[s.notice, error && s.noticeError]}><Ionicons name={error ? "alert-circle-outline" : "checkmark-circle-outline"} size={17} color={error ? "#FF9A9A" : colors.green}/><Text style={[s.noticeText, error && s.noticeErrorText]}>{message}</Text></View> : null}
        <Pressable onPress={submit} disabled={busy} style={({ pressed }) => [s.primary, pressed && s.pressed, busy && s.disabled]}>{busy ? <ActivityIndicator color="#171020"/> : <><Text style={s.primaryText}>{mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : mode === "update-password" ? "Update password" : "Send reset link"}</Text><Ionicons name="arrow-forward" size={18} color="#171020"/></>}</Pressable>
        {mode === "recovery" && <Pressable onPress={() => { setMode("signin"); notice(""); }} style={s.backToSignIn}><Text style={s.forgotText}>Back to sign in</Text></Pressable>}
        {mode !== "recovery" && mode !== "update-password" && <><View style={s.separator}><View style={s.rule}/><Text style={s.or}>OR CONTINUE WITH</Text><View style={s.rule}/></View><View style={s.socialRow}><Pressable onPress={() => social("google")} disabled={busy} style={s.social}><Text style={s.google}>G</Text><Text style={s.socialText}>Google</Text></Pressable><Pressable onPress={() => social("apple")} disabled={busy} style={s.social}><Ionicons name="logo-apple" size={19} color={colors.text}/><Text style={s.socialText}>Apple</Text></Pressable><Pressable onPress={() => social("facebook")} disabled={busy} style={s.social}><Ionicons name="logo-facebook" size={19} color="#8AB4FF"/><Text style={s.socialText}>Facebook</Text></Pressable></View></>}
      </View>
      <Text style={s.legal}>By continuing, you agree to our Terms of Service and Privacy Policy.</Text>
      {!isSupabaseConfigured && <Text style={s.configHint}>Sign-in is not connected on this device yet. Add the public project values to the local .env file.</Text>}
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24 }, flex: { flex: 1 }, scroll: { flexGrow: 1, paddingBottom: 24 },
  back: { height: 44, flexDirection: "row", alignItems: "center", gap: 5 }, backText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  heading: { paddingTop: 24, paddingBottom: 27 }, brandMark: { width: 46, height: 46, borderRadius: 16, backgroundColor: "#2B2040", borderWidth: 1, borderColor: "#554071", alignItems: "center", justifyContent: "center", marginBottom: 22 },
  brandLetters: { color: "#D8C3FF", fontSize: 23, fontWeight: "900", letterSpacing: -1.2 }, eyebrow: { color: colors.purpleLight, fontSize: 9, fontWeight: "800", letterSpacing: 1.8 },
  title: { color: colors.text, fontSize: 34, lineHeight: 40, fontWeight: "800", letterSpacing: -1.2, marginTop: 8 }, subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9, maxWidth: 310 },
  form: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, padding: 18 }, tabs: { flexDirection: "row", backgroundColor: colors.background, padding: 4, borderRadius: 13, marginBottom: 22 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: 10 }, activeTab: { backgroundColor: "#302344" }, tabText: { color: colors.muted, fontSize: 12, fontWeight: "700" }, activeTabText: { color: "#E5D8FF" },
  label: { color: "#B7AEC5", fontSize: 9, fontWeight: "800", letterSpacing: 1.3, marginBottom: 8, marginTop: 7 }, input: { height: 52, borderRadius: 13, borderWidth: 1, borderColor: "#393245", backgroundColor: "#100D17", paddingHorizontal: 14, color: colors.text, fontSize: 14, marginBottom: 13 },
  passwordField: { height: 52, borderRadius: 13, borderWidth: 1, borderColor: "#393245", backgroundColor: "#100D17", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", marginBottom: 4 }, passwordInput: { flex: 1, color: colors.text, fontSize: 14 },
  forgot: { alignSelf: "flex-end", paddingVertical: 10 }, forgotText: { color: colors.purpleLight, fontSize: 11, fontWeight: "700" }, primary: { height: 54, borderRadius: 14, backgroundColor: colors.purple, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, marginTop: 14 },
  primaryText: { color: "#171020", fontSize: 14, fontWeight: "800" }, pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] }, disabled: { opacity: 0.55 },
  notice: { flexDirection: "row", alignItems: "flex-start", gap: 8, backgroundColor: "#1C3028", borderRadius: 12, padding: 11, marginTop: 12 }, noticeError: { backgroundColor: "#351F26" },
  noticeText: { color: "#BDEBD4", fontSize: 11, lineHeight: 17, flex: 1 }, noticeErrorText: { color: "#FFC0C0" }, separator: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 21 },
  rule: { flex: 1, height: 1, backgroundColor: colors.border }, or: { color: "#81798D", fontSize: 8, fontWeight: "800", letterSpacing: 1 }, socialRow: { flexDirection: "row", gap: 8 },
  social: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, borderColor: "#393245", backgroundColor: "#100D17", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  google: { color: colors.text, fontSize: 16, fontWeight: "900" }, socialText: { color: "#E9E3F2", fontSize: 10, fontWeight: "700" }, backToSignIn: { alignItems: "center", paddingTop: 15 },
  helper: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 8 },
  legal: { color: "#756E80", fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 22 }, configHint: { color: "#9E94AC", fontSize: 10, textAlign: "center", lineHeight: 15, marginTop: 12 },
});
