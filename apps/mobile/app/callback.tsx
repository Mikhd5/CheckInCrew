import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import * as Linking from "expo-linking";
import type { EmailOtpType } from "@supabase/supabase-js";
import { colors } from "../src/design/tokens";
import { supabase } from "../src/lib/supabase";

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string; token_hash?: string; type?: string; access_token?: string; refresh_token?: string; error_description?: string }>();
  const [message, setMessage] = useState("Finishing your sign-in…");
  useEffect(() => {
    let active = true;
    const finish = async (url?: string | null) => {
      if (!supabase) { setMessage("Sign-in is not configured on this device."); return; }
      const parsed = url ? Linking.parse(url) : null;
      const query = (parsed?.queryParams || params) as Record<string, string | string[] | undefined>;
      const fragmentText = url?.includes("#") ? url.split("#").slice(1).join("#") : "";
      const fragment = new URLSearchParams(fragmentText);
      const read = (key: string) => {
        const value = query[key];
        const queryValue = Array.isArray(value) ? value[0] : value;
        return typeof queryValue === "string" ? queryValue : fragment.get(key);
      };
      const code = read("code") || params.code;
      const tokenHash = read("token_hash") || params.token_hash;
      const otpType = read("type") || params.type;
      const accessToken = read("access_token") || params.access_token;
      const refreshToken = read("refresh_token") || params.refresh_token;
      const errorDescription = read("error_description") || params.error_description;
      const flow = read("flow");
      if (errorDescription) { setMessage(errorDescription); return; }
      try {
        if (tokenHash && otpType) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType as EmailOtpType });
          if (error) throw error;
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) throw error;
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (!data.session) throw new Error("The sign-in link is invalid or has expired.");
        }
        if (active) {
          if (otpType === "recovery" || flow === "recovery") router.replace({ pathname: "/auth", params: { mode: "update-password" } });
          else router.replace("/(tabs)");
        }
      } catch (e) { if (active) setMessage(e instanceof Error ? e.message : "Could not finish sign-in. Please try again."); }
    };
    Linking.getInitialURL().then((url) => { if (url) void finish(url); else void finish(); });
    const subscription = Linking.addEventListener("url", ({ url }) => { void finish(url); });
    return () => { active = false; subscription.remove(); };
  }, []);
  return <SafeAreaView style={s.safe}><View style={s.content}><ActivityIndicator color={colors.purple} size="large"/><Text style={s.title}>{message}</Text></View></SafeAreaView>;
}
const s = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 18 }, title: { color: colors.text, fontSize: 15, lineHeight: 22, textAlign: "center" } });