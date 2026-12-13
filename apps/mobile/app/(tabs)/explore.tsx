import { Text, View, StyleSheet } from "react-native";
import { Panel, Pill, Screen, SectionTitle } from "../../src/components/Screen";
import { colors } from "../../src/theme";

const challenges = [
  { emoji: "🏃", name: "Move a little", detail: "Walk, run or stretch for 20 minutes", tag: "MOVEMENT", count: "1,240 crews" },
  { emoji: "📚", name: "Read every day", detail: "Give a good book 10 focused minutes", tag: "LEARNING", count: "860 crews" },
  { emoji: "💧", name: "Hydration check", detail: "Build a steady water-drinking rhythm", tag: "WELLBEING", count: "2,105 crews" },
  { emoji: "🌙", name: "Wind down well", detail: "Create a calmer evening routine", tag: "MINDFULNESS", count: "540 crews" }
];

export default function ExploreScreen() {
  return (
    <Screen eyebrow="Find your next small win" title="Explore challenges." subtitle="Good things happen when you make a little room for them.">
      <View style={styles.search}><Text style={styles.searchText}>⌕   Search challenges</Text></View>
      <View style={styles.filters}><Pill>FOR YOU</Pill><Pill>POPULAR</Pill><Pill>NEW</Pill></View>
      <SectionTitle trailing="CURATED FOR YOU">Pick your next move</SectionTitle>
      {challenges.map((item) => <Panel key={item.name}>
        <View style={styles.row}>
          <View style={styles.emoji}><Text style={{ fontSize: 26 }}>{item.emoji}</Text></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.detail}>{item.detail}</Text>
          </View>
        </View>
        <View style={styles.meta}><Pill>{item.tag}</Pill><Text style={styles.count}>{item.count}</Text></View>
      </Panel>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  search: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 15, padding: 15 },
  searchText: { color: colors.muted, fontSize: 14 },
  filters: { flexDirection: "row", gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 13 },
  emoji: { width: 54, height: 54, borderRadius: 17, backgroundColor: colors.surfaceRaised, alignItems: "center", justifyContent: "center" },
  name: { color: colors.text, fontSize: 17, fontWeight: "800" },
  detail: { color: colors.secondary, fontSize: 12, lineHeight: 18 },
  meta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  count: { color: colors.muted, fontSize: 11 }
});