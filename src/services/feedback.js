import * as Haptics from "expo-haptics";
import { Alert } from "react-native";

const touch = () => Haptics.selectionAsync().catch(() => {});
const ask = (msg, fn, label = "Delete") =>
  Alert.alert(msg, undefined, [
    { text: "Cancel", style: "cancel" },
    { text: label, onPress: fn, style: "destructive" },
  ]);

export { ask, touch };
