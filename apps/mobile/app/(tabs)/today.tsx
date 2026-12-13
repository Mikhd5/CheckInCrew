import { Text, View, StyleSheet } from "react-native";
import { ActionButton, Panel, Pill, Screen, SectionTitle } from "../../src/components/Screen";
import { colors } from "../../src/theme";

export default function TodayScreen() {
  return (
    <Screen eyebrow="Sunday, December 13" title="Let's make today count." subtitle="A little progress, shared with the people who keep you going.">
      <Panel>
        <SectionTitle trailing="24 HOURS">Crew stories</SectionTitle>
        <View style={styles.stories}>
          <View style={styles.storyAdd}><Text style={styles.plus}>+</Text><Text style={styles.storyLabel}>Your story</Text></View>
          <View style={styles.storyItem}><View style={styles.storyRing}><Text style={styles.storyEmoji}>🚐</Text></View><Text style={styles.storyLabel}>Mikhail</Text></View>
          <View style={styles.storyItem}><View style={styles.storyRing}><Text style={styles.storyEmoji}>🌅</Text></View><Text style={styles.storyLabel}>Anna</Text></View>
        </View>
      </Panel>
      <Panel style={styles.feature}>
        <Pill tone="green">● YOUR CREW IS HERE</Pill>
        <Text style={styles.featureTitle}>Show up for yourself.{"\n"}<Text style={{ color: colors.lilac }}>Show up together.</Text></Text>
        <Text style={styles.copy}>Pick one small promise for today. Your people are right here to cheer you on.</Text>
        <ActionButton label="Find a challenge  →" />
        <ActionButton label="Invite friends" secondary />
      </Panel>
      <Panel>
        <SectionTitle trailing="YOUR WEEK">Small wins add up</SectionTitle>
        <View style={styles.progressRow}><Text style={styles.progressValue}>3 / 5</Text><Pill>WEEKLY GOAL</Pill></View>
        <View style={styles.track}><View style={styles.fill} /></View>
        <Text style={styles.copy}>Three days showing up this week. Two more to reach your personal goal.</Text>
      </Panel>
    </Screen>
  );
}
const styles = StyleSheet.create({
  stories: { flexDirection: "row", gap: 18, paddingTop: 6 },
  storyAdd: { alignItems: "center", gap: 7 },
  plus: { width: 70, height: 70, borderRadius: 40, borderWidth: 2, borderStyle: "dashed", borderColor: colors.purple, color: colors.lilac, fontSize: 34, textAlign: "center", lineHeight: 65 },
  storyItem: { alignItems: "center", gap: 7 },
  storyRing: { width: 70, height: 70, borderRadius: 40, borderWidth: 3, borderColor: colors.lilac, backgroundColor: colors.purpleSoft, alignItems: "center", justifyContent: "center" },
  storyEmoji: { fontSize: 29 },
  storyLabel: { color: colors.secondary, fontSize: 12, fontWeight: "700" },
  feature: { backgroundColor: "#211A35", borderColor: "#5B467F" },
  featureTitle: { color: colors.text, fontSize: 28, lineHeight: 32, fontWeight: "900", letterSpacing: -1 },
  copy: { color: colors.secondary, fontSize: 13, lineHeight: 21 },
  progressRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  progressValue: { color: colors.text, fontSize: 29, fontWeight: "900" },
  track: { height: 8, backgroundColor: colors.surfaceRaised, borderRadius: 9, overflow: "hidden" },
  fill: { width: "60%", height: 8, backgroundColor: colors.lilac, borderRadius: 9 }
});