import { Text, View, StyleSheet } from "react-native";
import { Panel, Pill, Screen, SectionTitle } from "../../src/components/Screen";
import { colors } from "../../src/theme";

const members = [{ initials: "MT", name: "Mikhail", status: "Checked in today", color: "#F29BC5" }, { initials: "AN", name: "Anna", status: "One small win today", color: "#9AD7C4" }, { initials: "JL", name: "James", status: "On a 5-day streak", color: "#E8C47A" }];

export default function CrewScreen() {
  return (
    <Screen eyebrow="Better together" title="Your crew." subtitle="A little encouragement can change someone's whole day.">
      <Panel>
        <SectionTitle trailing="3 MEMBERS">The everyday crew</SectionTitle>
        {members.map((m, i) => <View key={m.name} style={styles.member}>
          <View style={[styles.avatar, { backgroundColor: m.color }]}><Text style={styles.initials}>{m.initials}</Text></View>
          <View style={{ flex: 1, gap: 3 }}><Text style={styles.name}>{m.name}</Text><Text style={styles.status}>{m.status}</Text></View>
          <Text style={styles.cheer}>♡</Text>
        </View>)}
      </Panel>
      <Panel style={styles.invite}>
        <Pill>YOUR PEOPLE, YOUR PACE</Pill>
        <Text style={styles.inviteTitle}>Good things are better shared.</Text>
        <Text style={styles.status}>Invite a friend and make your next small win a team thing.</Text>
        <View style={styles.inviteButton}><Text style={styles.inviteButtonText}>Invite friends  ↗</Text></View>
      </Panel>
      <Text style={styles.disclaimer}>Sample crew shown for the native interface preview. Live memberships and activity will be connected to Supabase after security verification.</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  member: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 7 },
  avatar: { width: 43, height: 43, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  initials: { color: "#241A2D", fontSize: 12, fontWeight: "900" },
  name: { color: colors.text, fontSize: 14, fontWeight: "800" },
  status: { color: colors.secondary, fontSize: 12, lineHeight: 18 },
  cheer: { color: colors.lilac, fontSize: 24 },
  invite: { backgroundColor: "#241C39", borderColor: "#554174" },
  inviteTitle: { color: colors.text, fontSize: 23, lineHeight: 28, fontWeight: "900" },
  inviteButton: { backgroundColor: colors.purpleSoft, padding: 14, borderRadius: 14, alignItems: "center" },
  inviteButtonText: { color: colors.lilac, fontSize: 13, fontWeight: "800" },
  disclaimer: { color: colors.muted, fontSize: 11, lineHeight: 17 }
});