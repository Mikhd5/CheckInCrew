import { Text, View, StyleSheet } from "react-native";
import { Panel, Pill, Screen, SectionTitle } from "../../src/components/Screen";
import { colors } from "../../src/theme";

export default function ProfileScreen() {
  return (
    <Screen eyebrow="Your journey" title="A little better, every day." subtitle="Your progress is personal. Your wins deserve to be celebrated.">
      <Panel style={styles.profile}>
        <View style={styles.avatar}><Text style={styles.avatarText}>MT</Text></View>
        <Text style={styles.name}>Mikhail</Text>
        <Text style={styles.handle}>@mikhail · Member since today</Text>
        <Pill>LEVEL 1 · GETTING STARTED</Pill>
      </Panel>
      <Panel>
        <SectionTitle trailing="YOUR ACTIVITY">Your progress</SectionTitle>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.value}>03</Text><Text style={styles.label}>Check-ins</Text></View>
          <View style={styles.stat}><Text style={styles.value}>02</Text><Text style={styles.label}>Challenges</Text></View>
          <View style={styles.stat}><Text style={styles.value}>01</Text><Text style={styles.label}>Crew</Text></View>
        </View>
      </Panel>
      <Panel>
        {["Edit profile", "Achievements", "Notifications", "Privacy & security", "Help & support"].map((x) => <View key={x} style={styles.row}><Text style={styles.rowText}>{x}</Text><Text style={styles.chevron}>›</Text></View>)}
      </Panel>
      <Text style={styles.note}>Profile details and statistics are sample content in this first native UI build.</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  profile: { alignItems: "center", paddingVertical: 25 },
  avatar: { width: 76, height: 76, borderRadius: 40, backgroundColor: colors.pink, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#29182A", fontSize: 20, fontWeight: "900" },
  name: { color: colors.text, fontSize: 22, fontWeight: "900" },
  handle: { color: colors.muted, fontSize: 12 },
  stats: { flexDirection: "row", justifyContent: "space-around" },
  stat: { alignItems: "center", gap: 4 },
  value: { color: colors.text, fontSize: 27, fontWeight: "900" },
  label: { color: colors.secondary, fontSize: 11 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowText: { color: colors.text, fontSize: 14, fontWeight: "600" },
  chevron: { color: colors.muted, fontSize: 22 },
  note: { color: colors.muted, fontSize: 11, textAlign: "center", lineHeight: 17 }
});