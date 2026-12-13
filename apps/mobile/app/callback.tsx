import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import * as Linking from "expo-linking";
import { colors } from "../src/design/tokens";
import { supabase } from "../src/lib/supabase";

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; access_token?: string; refresh_token?: string; error_description?: string }>();
  const [message, setMessage] = useState("Finishing your sign-in…");

  useEffect(() => {
    let active = true;
    const finish = async (url?: string | null) => {
      if (!supabase) { setMessage("Sign-in is not configured on this device."); return; }
      const parsed = url ? Linking.parse(url) : { queryParams: params, fragment: "" };
      const query = parsed.queryParams || {};
      const code = typeof query.code === "string" ? query.code : params.code;
      const accessToken = typeof query.access_token === "string" ? query.access_token : params.access_token;
      const refreshToken = typeof query.refresh_token === "string" ? query.refresh_token : params.refresh_token;
      const errorDescription = typeof query.error_description === "string" ? query.error_description : params.error_description;
      if (errorDescription) { setMessage(errorDescription); return; }
      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) throw error;
        } else {
          const { data } = await supabase.auth.getSession();
          if (!data.session) throw new Error("The sign-in link is invalid or has expired.");
        }
        if (active) router.replace("/(tabs)");
      } catch (e) {
        if (active) setMessage(e instanceof Error ? e.message : "Could not finish sign-in. Please try again.");
      }
    };
    Linking.getInitialURL().then((url) => { if (url) void finish(url); else void finish(); });
    const subscription = Linking.addEventListener("url", ({ url }) => { void finish(url); });
    return () => { active = false; subscription.remove(); };
  }, []);
  return <SafeAreaView style={s.safe}><View style={s.content}><ActivityIndicator color={colors.purple} size="large"/><Text style={s.title}>{message}</Text></View></SafeAreaView>;
}
const s = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 18 }, title: { color: colors.text, fontSize: 15, lineHeight: 22, textAlign: "center" } });
