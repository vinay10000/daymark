import React from "react";

const Theme = React.createContext({ prefs: {} });
function useTheme() {
  return React.useContext(Theme);
}
const ink = "#17342F",
  teal = "#096454",
  orange = "#FF995D",
  muted = "#576B65",
  line = "#DFE5DF",
  paper = "#F8F8F3",
  soft = "#E1F0E8",
  white = "#fff";
const colors = [
  "#5266AE",
  "#A15429",
  "#22806A",
  "#9055A4",
  "#B84360",
  "#3876A2",
];
const symbols = [
  "droplet",
  "book-open",
  "activity",
  "heart",
  "sun",
  "feather",
  "coffee",
];
const row = { flexDirection: "row", alignItems: "center", gap: 10 },
  between = { ...row, justifyContent: "space-between" },
  grow = { flex: 1 },
  card = {
    padding: 16,
    borderRadius: 19,
    backgroundColor: white,
    borderColor: line,
    borderWidth: 1,
    gap: 12,
  },
  field = {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "transparent",
    minHeight: 50,
    backgroundColor: "#F0F2EE",
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    color: ink,
    fontFamily: "Medium",
  },
  center = { alignItems: "center", justifyContent: "center" };
function palette(dark, prefs) {
  const p = dark
    ? {
        ink: "#F0F7F4",
        teal: "#8EE2C9",
        orange: "#FF9F69",
        muted: "#ADC3BF",
        line: "#304545",
        paper: "#0C191A",
        soft: "#1D3C37",
        white: "#16292A",
        colors: [
          "#ABBBFF",
          "#FFBB8F",
          "#84DFC3",
          "#E4AEF5",
          "#FF94AE",
          "#98D4FF",
        ],
      }
    : { ink, teal, orange, muted, line, paper, soft, white, colors };

  const softTint =
    {
      Blue: dark ? "#1A354B" : "#E4EFF9",
      Purple: dark ? "#372945" : "#F0E8F7",
      Green: dark ? "#1D3927" : "#E3F1E3",
    }[prefs.accent] || p.soft;
  return {
    ...p,
    soft: softTint,
    surface: dark ? "#213535" : "#EDF0EB",
    teal:
      {
        Blue: dark ? "#98D4FF" : "#23578B",
        Purple: dark ? "#E4AEF5" : "#71398D",
        Green: dark ? "#94E5AD" : "#176239",
      }[prefs.accent] || p.teal,
    dark,
    prefs,
    field: {
      ...field,
      color: p.ink,
      fontSize: 16 * (prefs.scale || 1),
      backgroundColor: dark ? "#213535" : "#EDF0EB",
    },
    card: { ...card, backgroundColor: p.white, borderColor: p.line },
  };
}

export { useTheme, row, grow, center, between, symbols, palette, teal, Theme };
