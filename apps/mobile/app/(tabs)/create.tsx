import { Text, View, StyleSheet } from "react-native";
import { Panel, Pill, Screen } from "../../src/components/Screen";
import { colors } from "../../src/theme";

export default function CreateScreen() {
  return (
    <Screen eyebrow="Make it yours" title="Create a challenge." subtitle="A small promise becomes easier to keep when your crew is part of it.">
      <Panel>
        <Text style={styles.label}>CHALLENGE NAME</Text>
        <View style={styles.field}><Text style={styles.placeholder}>e.g. 20 minutes outside</Text></View>
        <Text style={styles.label}>CHOOSE A CATEGORY</Text>
        <View style={styles.categories}>{["Movement", "Learning", "Wellbeing", "Mindfulness"].map((x, i) => <Pill key={x}>{["✦ ","▤ ","♡ ","☾ "][i]}{x}</Pill>)}</View>
        <Text style={styles.label}>HOW LONG?</Text>
        <View style={styles.durations}>{["7 days", "14 days", "30 days"].map((x, i) => <View key={x} style={[styles.duration, i === 0 && styles.durationActive]}><Text style={[styles.durationText, i === 0 && styles.durationTextActive]}>{x}</Text></View>)}</View>
      </Panel>
      <Panel>
        <Text style={styles.label}>WHO CAN JOIN?</Text>
        <Text style={styles.option}>🔒  Invite-only crew</Text>
        <Text style={styles.helper}>Your challenge stays private. You choose who gets an invitation.</Text>
      </Panel>
      <View style={styles.button}><Text style={styles.buttonText}>Create challenge  →</Text></View>
      <Text style={styles.note}>Preview layout — challenge creation will connect to your CheckInCrew account in the next integration phase.</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  label: { color: colors.lilac, fontSize: 10, fontWeight: "900", letterSpacing: 1.7 },
  field: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 15, backgroundColor: colors.background },
  placeholder: { color: colors.muted, fontSize: 14 },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  durations: { flexDirection: "row", gap: 8 },
  duration: { flex: 1, paddingVertical: 13, borderRadius: 13, alignItems: "center", backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  durationActive: { backgroundColor: colors.purpleSoft, borderColor: colors.purple },
  durationText: { color: colors.secondary, fontSize: 12, fontWeight: "700" },
  durationTextActive: { color: colors.text },
  option: { color: colors.text, fontSize: 15, fontWeight: "700" },
  helper: { color: colors.secondary, fontSize: 12, lineHeight: 19 },
  button: { minHeight: 50, borderRadius: 16, backgroundColor: colors.lilac, alignItems: "center", justifyContent: "center" },
  buttonText: { color: "#211630", fontSize: 14, fontWeight: "900" },
  note: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: "center" }
});