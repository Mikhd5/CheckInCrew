import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, space, typeScale } from "../theme";

export function Screen({ eyebrow, title, subtitle, children }: {
  eyebrow?: string; title: string; subtitle?: string; children: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandRow}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>cc</Text></View>
        <View style={styles.brandCopy}>
          <Text style={styles.brandName}>CheckInCrew</Text>
          <Text style={styles.tagline}>SHOW UP. LEVEL UP. TOGETHER.</Text>
        </View>
        <View style={styles.account}><Text style={styles.accountText}>MT</Text></View>
      </View>
      <View style={styles.hero}>
        {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>}
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {children}
      <View style={{ height: 20 }} />
    </ScrollView>
    </SafeAreaView>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function SectionTitle({ children, trailing }: { children: string; trailing?: string }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {!!trailing && <Text style={styles.trailing}>{trailing}</Text>}
    </View>
  );
}

export function Pill({ children, tone = "purple" }: { children: ReactNode; tone?: "purple" | "green" }) {
  return <View style={[styles.pill, tone === "green" && styles.pillGreen]}>
    <Text style={[styles.pillText, tone === "green" && styles.pillTextGreen]}>{children}</Text>
  </View>;
}

export function ActionButton({ label, secondary = false }: { label: string; secondary?: boolean }) {
  return <View style={[styles.button, secondary && styles.buttonSecondary]}>
    <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
  </View>;
}

export function BodyText({ children }: { children: string }) {
  return <Text style={styles.body}>{children}</Text>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space.lg, paddingTop: 14, gap: space.lg },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 11, paddingBottom: 17, borderBottomWidth: 1, borderBottomColor: colors.border },
  brandMark: { width: 43, height: 43, borderRadius: 14, backgroundColor: colors.purpleSoft, borderWidth: 1, borderColor: "#7554B5", alignItems: "center", justifyContent: "center" },
  brandMarkText: { color: colors.text, fontSize: 19, fontWeight: "900", letterSpacing: -1 },
  brandCopy: { flex: 1, gap: 2 },
  brandName: { color: colors.text, fontSize: 18, fontWeight: "800", letterSpacing: -0.5 },
  tagline: { color: colors.muted, fontSize: 8, letterSpacing: 1.8, fontWeight: "800" },
  account: { width: 38, height: 38, borderRadius: 20, backgroundColor: colors.pink, alignItems: "center", justifyContent: "center" },
  accountText: { color: "#2B1A2B", fontSize: 12, fontWeight: "900" },
  hero: { gap: 8, paddingTop: 6 },
  eyebrow: { color: colors.lilac, fontSize: typeScale.caption, fontWeight: "900", letterSpacing: 2.4 },
  title: { color: colors.text, fontSize: typeScale.hero, lineHeight: 39, fontWeight: "900", letterSpacing: -1.6 },
  subtitle: { color: colors.secondary, fontSize: typeScale.body, lineHeight: 23, maxWidth: 330 },
  panel: { padding: 18, borderRadius: 25, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 13 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { color: colors.text, fontSize: typeScale.heading, fontWeight: "800", letterSpacing: -0.4 },
  trailing: { color: colors.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  pill: { alignSelf: "flex-start", backgroundColor: colors.purpleSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  pillGreen: { backgroundColor: "#1C3A36" },
  pillText: { color: colors.lilac, fontSize: 10, fontWeight: "800", letterSpacing: 0.8 },
  pillTextGreen: { color: colors.green },
  button: { minHeight: 48, borderRadius: 16, backgroundColor: colors.lilac, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  buttonSecondary: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: "#211630", fontSize: 14, fontWeight: "900" },
  buttonTextSecondary: { color: colors.text },
  body: { color: colors.secondary, fontSize: 14, lineHeight: 22 }
});