import { Platform } from "react-native";
import { requireOptionalNativeModule } from "expo";

const widget =
  Platform.OS === "android" ? requireOptionalNativeModule("DayWidgets") : null;

export { widget };
