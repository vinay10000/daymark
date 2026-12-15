import Feather from "@expo/vector-icons/Feather";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { DMSans_800ExtraBold } from "@expo-google-fonts/dm-sans/800ExtraBold";

const fontsToLoad = {
  Display: require("@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf"),
  Display: require("@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf"),
  Medium: DMSans_500Medium,
  Bold: DMSans_700Bold,
  Extra: DMSans_800ExtraBold,
  AtkinsonHyperlegible: require("@expo-google-fonts/atkinson-hyperlegible/400Regular/AtkinsonHyperlegible_400Regular.ttf"),
  AtkinsonHyperlegibleBold: require("@expo-google-fonts/atkinson-hyperlegible/700Bold/AtkinsonHyperlegible_700Bold.ttf"),
  Chivo: require("@expo-google-fonts/chivo/400Regular/Chivo_400Regular.ttf"),
  ChivoBold: require("@expo-google-fonts/chivo/700Bold/Chivo_700Bold.ttf"),
  Inter: require("@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf"),
  InterBold: require("@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf"),
  Manrope: require("@expo-google-fonts/manrope/400Regular/Manrope_400Regular.ttf"),
  ManropeBold: require("@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf"),
  Outfit: require("@expo-google-fonts/outfit/400Regular/Outfit_400Regular.ttf"),
  OutfitBold: require("@expo-google-fonts/outfit/700Bold/Outfit_700Bold.ttf"),
  RedditSans: require("@expo-google-fonts/reddit-sans/400Regular/RedditSans_400Regular.ttf"),
  RedditSansBold: require("@expo-google-fonts/reddit-sans/700Bold/RedditSans_700Bold.ttf"),
  ...Feather.font,
};
export { fontsToLoad };
