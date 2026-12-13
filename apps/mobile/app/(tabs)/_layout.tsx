import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors, typeScale } from "../../src/theme";

const items = [
  { name: "today", title: "Today", glyph: "⌂" },
  { name: "explore", title: "Explore", glyph: "◎" },
  { name: "create", title: "Create", glyph: "+" },
  { name: "crew", title: "Crew", glyph: "♧" },
  { name: "profile", title: "Profile", glyph: "◯" }
] as const;

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      sceneStyle: { backgroundColor: colors.background },
      tabBarActiveTintColor: colors.lilac,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: {
        backgroundColor: colors.nav,
        borderTopColor: colors.border,
        height: 82,
        paddingTop: 10,
        paddingBottom: 22
      },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4 }
    }}>
      {items.map((item) => (
        <Tabs.Screen
          key={item.name}
          name={item.name}
          options={{
            title: item.title,
            tabBarIcon: ({ color, focused }) => (
              <Text style={{
                color,
                fontSize: item.name === "create" ? 27 : 23,
                fontWeight: "600",
                width: 34,
                height: 30,
                textAlign: "center",
                lineHeight: 29,
                borderRadius: 12,
                backgroundColor: focused && item.name === "create" ? colors.purpleSoft : "transparent"
              }}>{item.glyph}</Text>
            )
          }}
        />
      ))}
    </Tabs>
  );
}