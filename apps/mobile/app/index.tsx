import { useState } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "../src/design/tokens";

const benefits = [
  { icon: "checkmark-circle-outline" as const, text: "One small promise, made doable" },
  { icon: "people-outline" as const, text: "A crew that keeps you going" },
  { icon: "trending-up-outline" as const, text: "Progress you can actually feel" },
];

export default function WelcomeScreen() {
  const [busy, setBusy] = useState(false);
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topRow}>
        <View style={s.brandMark}><Text style={s.brandLetters}>cc</Text></View>
        <Text style={s.brandName}>CheckInCrew</Text>
        <View style={s.topSpacer} />
        <Pressable onPress={() => router.push("/auth")} hitSlop={12}>
          <Text style={s.signIn}>Sign in</Text>
        </Pressable>
      </View>
      <View style={s.hero}>
        <View style={s.art}>
          <View style={s.glow} /><View style={s.orbitOne} /><View style={s.orbitTwo} />
          <View style={s.centerBadge}><Ionicons name="people" size={43} color={colors.text} /></View>
          <View style={[s.person, s.personA]}><Ionicons name="sunny" size={19} color="#20152F" /></View>
          <View style={[s.person, s.personB]}><Ionicons name="heart" size={18} color="#20152F" /></View>
          <View style={[s.person, s.personC]}><Ionicons name="flash" size={18} color="#20152F" /></View>
          <View style={s.sparkle}><Ionicons name="sparkles" size={16} color="#20152F" /></View>
        </View>
        <Text style={s.eyebrow}>BETTER, SIDE BY SIDE</Text>
        <Text style={s.headline}>Show up for{"\n"}the things that{"\n"}matter.</Text>
        <Text style={s.subhead}>Build a habit with your people. Small steps count more when you take them together.</Text>
      </View>
      <View style={s.bottom}>
        {benefits.map((item) => <View style={s.benefit} key={item.text}><View style={s.benefitIcon}><Ionicons name={item.icon} size={19} color={colors.purpleLight} /></View><Text style={s.benefitText}>{item.text}</Text></View>)}
        <Pressable onPress={() => { setBusy(true); router.push("/auth"); setBusy(false); }} disabled={busy} style={({ pressed }) => [s.primary, pressed && s.pressed]}>
          <Text style={s.primaryText}>Get started</Text><Ionicons name="arrow-forward" size={19} color="#171020" />
        </Pressable>
        <Pressable onPress={() => router.replace("/(tabs)")} style={s.guest}><Text style={s.guestText}>Explore first</Text></Pressable>
        <Text style={s.terms}>By continuing, you agree to our Terms and Privacy Policy.</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 24 },
  topRow: { height: 54, flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: "#2B2040", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#554071" },
  brandLetters: { color: "#D8C3FF", fontSize: 18, fontWeight: "900", letterSpacing: -1 },
  brandName: { color: colors.text, fontSize: 16, fontWeight: "800", letterSpacing: -0.4 },
  topSpacer: { flex: 1 }, signIn: { color: colors.purpleLight, fontSize: 13, fontWeight: "700", padding: 8 },
  hero: { flex: 1, justifyContent: "center", alignItems: "flex-start", paddingBottom: 8 },
  art: { alignSelf: "center", width: 224, height: 206, alignItems: "center", justifyContent: "center", marginBottom: 24 },
  glow: { position: "absolute", width: 166, height: 166, borderRadius: 83, backgroundColor: "#241A35" },
  orbitOne: { position: "absolute", width: 202, height: 148, borderRadius: 100, borderWidth: 1, borderColor: "#403050", transform: [{ rotate: "-23deg" }] },
  orbitTwo: { position: "absolute", width: 164, height: 192, borderRadius: 100, borderWidth: 1, borderColor: "#33283F", transform: [{ rotate: "34deg" }] },
  centerBadge: { width: 104, height: 104, borderRadius: 34, backgroundColor: colors.purple, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-7deg" }], shadowColor: colors.purple, shadowOpacity: 0.24, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  person: { position: "absolute", width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.background },
  personA: { backgroundColor: "#FFD66B", top: 16, left: 34, transform: [{ rotate: "-12deg" }] },
  personB: { backgroundColor: "#F4A8C6", top: 26, right: 28, transform: [{ rotate: "12deg" }] },
  personC: { backgroundColor: "#82D9B0", bottom: 12, left: 38, transform: [{ rotate: "9deg" }] },
  sparkle: { position: "absolute", right: 28, bottom: 20, width: 34, height: 34, borderRadius: 12, backgroundColor: "#FFD66B", alignItems: "center", justifyContent: "center" },
  eyebrow: { color: colors.purpleLight, fontSize: 10, fontWeight: "800", letterSpacing: 2, marginBottom: 12 },
  headline: { color: colors.text, fontSize: 42, lineHeight: 45, fontWeight: "800", letterSpacing: -1.8 },
  subhead: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 14, maxWidth: 320 },
  bottom: { paddingBottom: spacing.md },
  benefit: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  benefitIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#211A2E", alignItems: "center", justifyContent: "center" },
  benefitText: { color: "#D9D3E3", fontSize: 13, fontWeight: "600" },
  primary: { height: 56, borderRadius: radius.md, backgroundColor: colors.purple, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 12 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  primaryText: { color: "#171020", fontSize: 15, fontWeight: "800" },
  guest: { alignItems: "center", paddingVertical: 13 }, guestText: { color: colors.purpleLight, fontSize: 13, fontWeight: "700" },
  terms: { color: "#70697B", textAlign: "center", fontSize: 9, lineHeight: 14 },
});
