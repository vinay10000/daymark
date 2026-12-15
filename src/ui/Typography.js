import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { useTheme } from "./theme";
import { words, languages, labels } from "../i18n/translations";
import { Text, Platform } from "react-native";

function T({
  display = false,
  literal,
  children,
  s = 15,
  b = false,
  c,
  style,
  ...props
}) {
  const { ink, prefs } = useTheme();
  c ??= ink;
  b = b || prefs.weight === "Bold";
  if (typeof children === "string" && !literal)
    children =
      words[languages[prefs.language]]?.split("|")[labels.indexOf(children)] ||
      children;
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily:
            display && (!prefs.font || prefs.font === "DM Sans")
              ? "Display"
              : [
                    "AtkinsonHyperlegible",
                    "Chivo",
                    "Inter",
                    "Manrope",
                    "Outfit",
                    "RedditSans",
                  ].includes(prefs.font)
                ? prefs.font + (b ? "Bold" : "")
                : prefs.font === "Native"
                  ? undefined
                  : prefs.font === "Mono"
                    ? Platform.select({ ios: "Menlo", android: "monospace" })
                    : b
                      ? "Bold"
                      : "Medium",
          fontWeight:
            ["Mono", "Native"].includes(prefs.font) && b ? "700" : undefined,
          fontSize: s * (prefs.scale || 1),
          color: c,
          letterSpacing: s >= 28 ? -1.1 : s >= 18 ? -0.45 : 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
function I({ n, c, s = 21 }) {
  const { ink } = useTheme();
  c ??= ink;
  return <Feather name={n} color={c} size={s} />;
}

export { I, T };
