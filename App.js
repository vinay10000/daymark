import React from "react";
import { useFonts } from "expo-font";
import { fontsToLoad } from "./src/ui/fonts";
import { useInitialData } from "./src/hooks/useInitialData";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, Text, ActivityIndicator } from "react-native";
import { center, teal } from "./src/ui/theme";
import { CTA } from "./src/ui/Controls";
import { Planner } from "./src/navigation/Planner";

export default function App() {
  const [fonts, error] = useFonts(fontsToLoad);
  const { data, problem, load } = useInitialData();
  return (
    <SafeAreaProvider>
      {problem ? (
        <View style={{ ...center, flex: 1, gap: 20 }}>
          <Text>Unable to load local data.</Text>
          <CTA title="Retry" on={load} />
        </View>
      ) : data && (fonts || error) ? (
        <Planner initial={data} />
      ) : (
        <ActivityIndicator style={{ flex: 1 }} color={teal} />
      )}
    </SafeAreaProvider>
  );
}
