import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack initialRouteName="index" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#0B0912" }, animation: "fade" }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" options={{ animation: "slide_from_right" }} />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SafeAreaProvider>
  );
}
