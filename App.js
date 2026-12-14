import { Easing, StyleSheet, AccessibilityInfo } from "react-native";
import { Animated, Linking } from "react-native";
import { createAudioPlayer } from "expo-audio";
import * as Clipboard from "expo-clipboard";
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
  Alert,
  Image,
  KeyboardAvoidingView,
  useWindowDimensions,
  Keyboard,
  Platform,
  Switch,
  AppState,
  ActivityIndicator,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Feather from "@expo/vector-icons/Feather";
import { useFonts } from "expo-font";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { DMSans_800ExtraBold } from "@expo-google-fonts/dm-sans/800ExtraBold";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Picker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import * as Documents from "expo-document-picker";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { requestAlerts, schedule, listenSnooze } from "./alerts";
const {
  date,
  shift,
  uid,
  fmt,
  clock,
  left,
  streak,
  order,
  seed,
  parse,
  pad,
} = require("./model");
import { useColorScheme, Share, PanResponder, Appearance } from "react-native";
import * as Calendar from "expo-calendar";
import * as SecureStore from "expo-secure-store";
import * as LocalAuth from "expo-local-authentication";
import { captureRef } from "react-native-view-shot";
import {
  recordHabit,
  stats,
  startWeek,
  finish,
  minutes,
  timeOf,
  gaps,
  move,
  habitValue,
} from "./logic";
const Theme = React.createContext({ prefs: {} });
function useTheme() {
  return React.useContext(Theme);
}
const ink = "#112F2E",
  teal = "#00574D",
  orange = "#F87232",
  muted = "#657572",
  line = "#E6E9E3",
  paper = "#FAFAF6",
  soft = "#E0F1E9",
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
const lake = require("./assets/lake.png"),
  key = "daymark-v1";
const row = { flexDirection: "row", alignItems: "center", gap: 10 },
  between = { ...row, justifyContent: "space-between" },
  grow = { flex: 1 },
  card = {
    padding: 17,
    borderRadius: 23,
    backgroundColor: white,
    borderColor: line,
    borderWidth: 1,
    gap: 12,
  },
  field = {
    borderRadius: 15,
    backgroundColor: "#F0F2EE",
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    color: ink,
    fontFamily: "Medium",
  },
  center = { alignItems: "center", justifyContent: "center" };
const touch = () => Haptics.selectionAsync().catch(() => {});
const ask = (msg, fn, label = "Delete") =>
  Alert.alert(msg, undefined, [
    { text: "Cancel", style: "cancel" },
    { text: label, onPress: fn, style: "destructive" },
  ]);
function palette(dark, prefs) {
  const p = dark
    ? {
        ink: "#F0F7F4",
        teal: "#8EE2C9",
        orange: "#FF9F69",
        muted: "#ACC1CA",
        line: "#2C414E",
        paper: "#091522",
        soft: "#18393D",
        white: "#142636",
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

  return {
    ...p,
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
      backgroundColor: dark ? "#203444" : "#F0F2EE",
    },
    card: { ...card, backgroundColor: p.white, borderColor: p.line },
  };
}
function Slice({ source, cols = 1, rows = 1, index = 0, style, bleed = 0 }) {
  const w = 100 + 2 * bleed;
  return (
    <View style={[style, { overflow: "hidden" }]} pointerEvents="none">
      <Image
        accessible={false}
        resizeMode="stretch"
        source={source}
        style={{
          position: "absolute",
          width: w * cols + "%",
          height: w * rows + "%",
          left: -((index % cols) * w + bleed) + "%",
          top: -(Math.floor(index / cols) * w + bleed) + "%",
        }}
      />
    </View>
  );
}
function Art({ i, size = 34 }) {
  return (
    <Slice
      source={require("./assets/atlas.png")}
      cols={4}
      rows={4}
      index={i}
      style={{ width: size, height: size }}
    />
  );
}
const covers = [
  require("./assets/morning.png"),
  require("./assets/plan.png"),
  require("./assets/garden.png"),
];
const scenes = [
  lake,
  require("./assets/fields.png"),
  require("./assets/night.png"),
  require("./assets/rail.png"),
];
function Landscape({ children, style, banner, scene = 0 }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  return (
    <View style={style}>
      <Slice
        source={
          banner == null
            ? scenes[scene]
            : dark
              ? require("./assets/dusk.png")
              : covers[banner]
        }
        rows={dark && banner != null ? 3 : 1}
        index={dark && banner != null ? banner : 0}
        bleed={1}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          borderRadius: style.borderRadius || 0,
        }}
      />
      {children}
    </View>
  );
}
function T({ literal, children, s = 15, b = false, c, style, ...props }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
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
          fontFamily: [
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
          letterSpacing: s >= 28 ? -1.3 : -0.2,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
function I({ n, c, s = 21 }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  c ??= ink;
  return <Feather name={n} color={c} size={s} />;
}
const Reduced = React.createContext(true);
function MotionProvider({ children }) {
  const [reduced, set] = useState(true);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      ?.then((v) => {
        if (alive) set(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => {
      alive = false;
      sub?.remove();
    };
  }, []);
  return <Reduced.Provider value={reduced}>{children}</Reduced.Provider>;
}
const Touch = Animated.createAnimatedComponent(Pressable);
function B({ children, on, style, label, selected, hold, expanded }) {
  const reduced = React.useContext(Reduced);
  const press = useRef(new Animated.Value(0)).current;
  const move = (down) => {
    if (reduced) return;
    Animated.timing(press, {
      toValue: down ? 1 : 0,
      duration: down ? 72 : 145,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, expanded }}
      onPress={on}
      onLongPress={hold}
      onPressIn={() => move(true)}
      onPressOut={() => move(false)}
      hitSlop={3}
      style={[
        style,
        !reduced && {
          opacity: press.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0.76],
          }),
          transform: [
            {
              scale: press.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.962],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Touch>
  );
}
function Reveal({ children, style }) {
  const reduced = React.useContext(Reduced);
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 205,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [reduced, v]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [7, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
function Bar({ n, total }) {
  const { teal } = useTheme();
  const reduced = React.useContext(Reduced);
  const target = Math.min(1, Math.max(0, n / (total || 1)));
  const value = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    if (reduced) {
      value.setValue(target);
      return;
    }
    const a = Animated.timing(value, {
      toValue: target,
      duration: 310,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [target, reduced, value]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={{
        height: 5,
        borderRadius: 9,
        overflow: "hidden",
        backgroundColor: "#9AAEAC52",
      }}
    >
      <Animated.View
        style={{
          height: 5,
          borderRadius: 9,
          backgroundColor: teal,
          width: value.interpolate({
            inputRange: [0, 1],
            outputRange: ["0%", "100%"],
          }),
        }}
      />
    </View>
  );
}
function Pulse({ active, children, style }) {
  const reduced = React.useContext(Reduced);
  const v = useRef(new Animated.Value(1)).current,
    previous = useRef(active);
  useEffect(() => {
    const changed = previous.current !== active;
    previous.current = active;
    if (reduced || !active || !changed) {
      v.setValue(1);
      return;
    }
    v.setValue(0.76);
    const a = Animated.spring(v, {
      toValue: 1,
      stiffness: 480,
      damping: 15,
      mass: 0.65,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [active, reduced, v]);
  return (
    <Animated.View style={[style, { transform: [{ scale: v }] }]}>
      {children}
    </Animated.View>
  );
}
function Line({ name, icon, detail, on, selected, label, expanded }) {
  const { line, muted, teal, ink } = useTheme();
  return (
    <B
      on={on}
      label={label}
      selected={selected}
      expanded={expanded}
      style={{
        ...row,
        minHeight: 49,
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: line,
      }}
    >
      {icon && <I n={icon} s={18} c={teal} />}
      <T b={!!selected || expanded} c={selected ? teal : ink} style={grow}>
        {name}
      </T>
      {detail != null && (
        <T s={13} numberOfLines={1} style={{ maxWidth: "43%" }} c={muted}>
          {String(detail)}
        </T>
      )}
      {selected === undefined ? (
        <I
          n={
            expanded == null
              ? "chevron-right"
              : expanded
                ? "chevron-up"
                : "chevron-down"
          }
          c={muted}
          s={17}
        />
      ) : selected ? (
        <I n="check" s={18} c={teal} />
      ) : null}
    </B>
  );
}
function Fold({ name, icon, detail, children }) {
  const [open, set] = useState(false);
  return (
    <View>
      <Line {...{ name, icon, detail }} expanded={open} on={() => set(!open)} />
      {open && (
        <Reveal style={{ gap: 14, paddingVertical: 14 }}>{children}</Reveal>
      )}
    </View>
  );
}
function Segments({ items, value, on }) {
  const { white, ink, muted, teal, line, dark, prefs } = useTheme();
  const [width, measure] = useState(0),
    reduced = React.useContext(Reduced);
  const index = items.indexOf(value);
  const x = useRef(new Animated.Value(Math.max(0, index))).current;
  useEffect(() => {
    if (reduced || index < 0) {
      x.setValue(Math.max(0, index));
      return;
    }
    const a = Animated.timing(x, {
      toValue: index,
      duration: 185,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [index, reduced, x]);
  if (
    items.length *
      (Math.max(...items.map((i) => String(i).length)) *
        6.7 *
        (prefs.scale || 1) +
        14) >
    330
  )
    return <Rail {...{ items, value, on }} />;
  return (
    <View
      style={{
        backgroundColor: dark ? "#1A3342" : "#E7ECE7",
        padding: 4,
        borderRadius: 15,
      }}
    >
      <View
        style={{ flexDirection: "row" }}
        onLayout={(e) => measure(e.nativeEvent.layout.width)}
      >
        {width > 0 && index >= 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: width / items.length,
              transform: [
                { translateX: Animated.multiply(x, width / items.length) },
              ],
              backgroundColor: dark ? "#2D4953" : white,
              borderRadius: 12,
              shadowColor: "#122A23",
              shadowOpacity: 0.09,
              shadowOffset: { height: 1, width: 0 },
              shadowRadius: 3,
            }}
          />
        )}
        {items.map((item, i) => (
          <B
            key={item}
            selected={i === index}
            style={{ ...grow, ...center, paddingVertical: 10, minHeight: 38 }}
            on={() => on(item)}
          >
            <T
              b={i === index}
              s={13}
              style={{ textAlign: "center" }}
              c={i === index ? teal : muted}
            >
              {String(item)}
            </T>
          </B>
        ))}
      </View>
    </View>
  );
}
function Rail({ items, value, on }) {
  const { teal, muted, line } = useTheme();
  return (
    <ScrollView
      horizontal
      style={{ flexGrow: 0 }}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 19, paddingHorizontal: 2 }}
    >
      {items.map((item) => (
        <B
          key={item}
          selected={value === item}
          on={() => on(item)}
          style={{
            paddingVertical: 11,
            borderBottomWidth: 2,
            borderColor: value === item ? teal : "transparent",
          }}
        >
          <T b={value === item} c={value === item ? teal : muted} s={14}>
            {String(item)}
          </T>
        </B>
      ))}
    </ScrollView>
  );
}
function Choices({ items, value, on }) {
  if (items.length <= 4 && items.length > 1)
    return <Segments {...{ items, value, on }} />;
  if (items.length > 8 || items.some((x) => String(x).length > 7))
    return (
      <View>
        {items.map((x) => (
          <Line
            key={x}
            name={String(x)}
            selected={value === x}
            on={() => on(x)}
          />
        ))}
      </View>
    );
  return <Rail {...{ items, value, on }} />;
}
function Selector({ label, title, on, count }) {
  const { teal, muted } = useTheme();
  return (
    <B
      label={label}
      on={on}
      style={{ ...row, minHeight: 44, gap: 6, flexShrink: 1 }}
    >
      <T numberOfLines={1} b s={20} style={{ flexShrink: 1 }}>
        {title}
      </T>
      <I n="chevron-down" c={teal} s={18} />
      {count != null && (
        <T c={muted} s={14}>
          {count}
        </T>
      )}
    </B>
  );
}
function SectionTitle({ children }) {
  const { muted } = useTheme();
  return (
    <T
      b
      c={muted}
      s={11}
      style={{ letterSpacing: 1.4, textTransform: "uppercase", marginTop: 10 }}
    >
      {children}
    </T>
  );
}
function SettingsIndex({ db, select }) {
  const groups = [
    [
      "Personalize",
      [
        ["Appearance", "sun", db.theme || "System"],
        ["Planner", "calendar", db.open || "Today"],
        ["Celebrations", "award"],
      ],
    ],
    [
      "Notifications",
      [
        ["Daily reminders", "bell", db.alerts ? "On" : "Off"],
        ["Alarms", "clock", db.alarmOptions?.enabled ? "On" : "Off"],
      ],
    ],
    [
      "Your data",
      [
        [
          "Archived habits",
          "archive",
          db.habits.filter((h) => h.archived).length,
        ],
        ["App lock", "lock"],
        ["Backup", "hard-drive"],
      ],
    ],
    ["Help", [["About", "info", "Daymark 1.5"]]],
  ];
  return (
    <View>
      {groups.map(([title, entries]) => (
        <View key={title} style={{ marginBottom: 11 }}>
          <SectionTitle>{title}</SectionTitle>
          {entries.map(([name, icon, detail]) => (
            <Line
              key={name}
              {...{ name, icon, detail }}
              on={() => select(name)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function Icon({ n, on, label, bg, c, size = 43 }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  bg ??= white;
  c ??= ink;
  return (
    <B
      label={label}
      on={on}
      style={{
        ...center,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
      }}
    >
      <I n={n} c={c} />
    </B>
  );
}
function CTA({ title, on, n = "check", bg }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  bg ??= teal;
  return (
    <B
      style={{
        ...row,
        ...center,
        borderRadius: 18,
        padding: 16,
        backgroundColor: bg,
      }}
      on={on}
    >
      <I n={n} c={white} s={19} />
      <T b s={16} c={white}>
        {title}
      </T>
    </B>
  );
}
function Chip({ name, on, active = false, color }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  color ??= teal;
  return (
    <B
      on={on}
      selected={active}
      style={{
        borderRadius: 30,
        paddingHorizontal: 15,
        paddingVertical: 11,
        backgroundColor: active ? color : dark ? soft : "#EDEFEA",
      }}
    >
      <T b s={13} c={active ? white : ink}>
        {name}
      </T>
    </B>
  );
}

function Check({ yes, on, label }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  return (
    <B
      on={on}
      label={label}
      selected={yes}
      style={{ ...center, width: 36, height: 44 }}
    >
      <Pulse
        active={yes}
        style={{
          ...center,
          width: 25,
          height: 25,
          borderWidth: 1.6,
          borderColor: yes ? teal : "#ADBCB9",
          borderRadius: 20,
          backgroundColor: yes ? teal : "transparent",
        }}
      >
        {yes && <I n="check" s={16} c={white} />}
      </Pulse>
    </B>
  );
}
function Decorations({ v, habit, update }) {
  const { colors, teal, soft, paper, white, ink } = useTheme();
  const art = (
    <View style={{ ...row, flexWrap: "wrap" }}>
      {(habit ? symbols : colors).map((x, i) =>
        habit ? (
          <B
            key={i}
            label={x}
            selected={v.i === i}
            style={{
              padding: 6,
              borderRadius: 16,
              backgroundColor: v.i === i ? soft : paper,
              borderColor: v.i === i ? teal : paper,
              borderWidth: 2,
            }}
            on={() => update({ i, icon: "", emoji: "" })}
          >
            <Art i={i} />
          </B>
        ) : (
          <Icon
            key={x}
            n={habit ? x : "check"}
            bg={habit ? (v.i === i ? teal : paper) : x}
            c={habit ? (v.i === i ? white : ink) : v.c === i ? white : x}
            label={habit ? x : "Color " + (i + 1)}
            on={() => update(habit ? { i } : { c: i })}
          />
        ),
      )}
    </View>
  );
  return habit ? (
    <Fold
      name="Icon & color"
      icon="feather"
      detail={v.emoji || v.icon || "Artwork"}
    >
      {art}
      <T b>Habit color</T>
      <View style={{ ...row, flexWrap: "wrap" }}>
        {palette(false, {}).colors.map((color, i) => (
          <Icon
            key={i}
            size={35}
            label={"Habit color " + (i + 1)}
            bg={color}
            n="check"
            c={(v.color ?? v.i % 6) === i ? "#fff" : color}
            on={() => update({ color: i })}
          />
        ))}
      </View>

      <Input
        placeholder="Emoji (optional)"
        value={v.emoji || ""}
        onChangeText={(emoji) => update({ emoji, icon: "" })}
        maxLength={8}
      />
      <Symbols {...{ v, update }} />
    </Fold>
  ) : (
    art
  );
}
function Symbols({ v, update }) {
  const [more, set] = useState(false);
  return (
    <>
      <Chip name="Icons and emojis" on={() => set(!more)} />
      {more && (
        <>
          <View style={{ ...row, flexWrap: "wrap" }}>
            {"heart book activity coffee music sun moon feather edit award smile droplet target briefcase camera star flag clock watch shopping-bag globe home gift wind headphones zap compass map-pin monitor phone code pen-tool mic umbrella users"
              .split(" ")
              .map((icon) => (
                <Icon
                  key={icon}
                  n={icon}
                  label={icon}
                  on={() => update({ icon, emoji: "" })}
                />
              ))}
          </View>

          <EmojiGrid
            items={Array.from(
              "💪🏃🥗💧📚💡✅🎯🙂🌱⏰🏆🎨🏊🚴🎸💰🧘🍎🥕🧠🦷💊🧹🌞🌛🚶🔥🛏📖📝🎹🍵🐶🌳",
            )}
            value={v.emoji}
            on={(emoji) => update({ emoji, icon: "" })}
          />
        </>
      )}
    </>
  );
}
function EmojiGrid({ items, value, on }) {
  const { soft } = useTheme();
  return (
    <View style={{ ...row, flexWrap: "wrap", gap: 4 }}>
      {items.map((x) => (
        <B
          key={x}
          selected={x === value}
          on={() => on(x)}
          style={{
            ...center,
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: x === value ? soft : "transparent",
          }}
        >
          <T s={21}>{x}</T>
        </B>
      ))}
    </View>
  );
}

function Empty({ title, detail, art = 8 }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  return (
    <View style={{ ...center, paddingVertical: 30, gap: 9 }}>
      <Art i={art} size={84} />
      <T s={18} b>
        {title}
      </T>
      <T c={muted} style={{ textAlign: "center" }}>
        {detail}
      </T>
    </View>
  );
}
function Sheet({ children, close, title, footer, back }) {
  const reduced = React.useContext(Reduced);
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  return (
    <Modal
      visible
      testID={"sheet-" + title}
      transparent
      animationType={reduced ? "none" : "slide"}
      onRequestClose={back || close}
    >
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: "#0B232868",
          justifyContent: "flex-end",
        }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          onPress={close}
          style={{ flex: 1 }}
        />
        <SafeAreaView
          edges={["bottom"]}
          style={{
            backgroundColor: white,
            maxHeight: "91%",
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
          }}
        >
          <View style={{ ...between, padding: 20, paddingBottom: 9 }}>
            {back && (
              <Icon label="Back to settings" n="chevron-left" on={back} />
            )}
            <T b s={22} style={grow} numberOfLines={1}>
              {title}
            </T>
            <Icon n="x" bg={paper} on={close} label="Close" />
          </View>
          <ScrollView
            style={{ flexShrink: 1 }}
            key={title}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: 20,
              paddingTop: 8,
              gap: 12,
              paddingBottom: footer ? 12 : 28,
            }}
          >
            {children}
          </ScrollView>
          {footer && (
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderColor: line,
              }}
            >
              {footer}
            </View>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
function Input(props) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  return (
    <TextInput
      placeholderTextColor={muted}
      selectionColor={teal}
      style={field}
      {...props}
    />
  );
}
function Editor({ enableAlerts, kind, item, db, close, save, remove }) {
  const {
    dark,
    ink,
    white,
    muted,
    soft,
    teal,
    orange,
    paper,
    colors,
    field,
    line,
    card,
    prefs,
  } = useTheme();
  const [full, expand] = useState(false);
  const [v, set] = useState(item),
    [pick, choose] = useState("");
  const task = kind === "task",
    habit = kind === "habit",
    update = (o) => set((prev) => ({ ...prev, ...o }));
  const submit = () => {
    if (!v.name.trim()) return Alert.alert("Enter a name first");
    if (
      kind === "project" &&
      db.projects.some(
        (x) =>
          x.id !== v.id && x.name.toLowerCase() === v.name.trim().toLowerCase(),
      )
    )
      return Alert.alert("Project already exists");
    if (
      (task || habit) &&
      (!Number.isInteger(Number(v.duration ?? 30)) ||
        Number(v.duration ?? 30) < 1 ||
        Number(v.duration ?? 30) > 1440)
    )
      return Alert.alert("Choose a duration from 1 to 1440 minutes");
    if (habit && ["Time", "Measure"].includes(v.type) && !(Number(v.goal) > 0))
      return Alert.alert("Enter a target above zero");
    if (
      task &&
      v.repeat &&
      Number(v.repeat) !== 0 &&
      (!v.day ||
        !Number.isInteger(+v.repeat) ||
        +v.repeat < 0 ||
        (v.until && v.until < v.day))
    )
      return Alert.alert("Check the date and repeat interval");
    let fresh = { ...v, name: v.name.trim(), sample: false };
    if (task && (item.day !== v.day || item.cadence !== v.cadence))
      delete fresh.anchorDay;
    if (task && v.slot && v.slot !== "Task in list" && (!v.day || !v.time))
      return Alert.alert("Choose a date and time for a timeline entry");
    if (habit && v.multiple && !(Number(v.goal) >= 1))
      return Alert.alert("Set a daily count");
    if (habit)
      Object.assign(fresh, {
        goal: Number(v.goal) || 1,
        created: v.created || [...v.log, date()].sort()[0],
      });
    if (
      habit &&
      item.id &&
      Number(item.goal || 1) !== fresh.goal &&
      (numeric(fresh) || fresh.multiple)
    ) {
      const d = date();
      if (
        !item.skips?.includes(d) &&
        (item.log.includes(d) || item.values?.[d] != null)
      )
        fresh = recordHabit(
          fresh,
          d,
          habitValue(item, d),
          item.journal?.[d] || "",
        );
    }
    if (task) {
      if (fresh.slot === "Note") {
        fresh.remind = "Off";
        fresh.alarm = false;
        fresh.repeat = 0;
        fresh.cadence = "Never";
        fresh.done = false;
      }
      fresh.repeat = Number(fresh.repeat) || 0;
      if (v.steps != null) {
        const matches = new Map();
        for (const step of v.subs || []) {
          if (!matches.has(step.name)) matches.set(step.name, []);
          matches.get(step.name).push(step);
        }
        fresh.subs = v.steps
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean)
          .map((name, i) => ({
            name,
            done: v.done || !!matches.get(name)?.shift()?.done,
          }));
      }
      delete fresh.steps;
    }
    if (
      !db.alerts &&
      (fresh.reminders?.length ||
        fresh.alarm ||
        (fresh.time && fresh.remind !== "Off" && fresh.slot !== "Note")) &&
      !fresh.archived
    )
      requestAlerts().then((ok) => {
        if (ok) enableAlerts();
        else Alert.alert("Allow notifications to receive reminders");
      });
    save(fresh);
  };
  return (
    <Sheet
      close={close}
      title={(item.id ? "Edit " : "New ") + kind}
      footer={
        <CTA title={item.id ? "Save changes" : "Create " + kind} on={submit} />
      }
    >
      {kind === "project" && !item.id && (
        <T c={muted} s={14}>
          Group related tasks in a list you can open from Plan.
        </T>
      )}
      <Input
        accessibilityLabel="Name"
        placeholder={task ? "What needs doing?" : "Name your " + kind}
        value={v.name}
        maxLength={task ? 180 : 50}
        onChangeText={(name) => update({ name })}
      />
      {task && (
        <>
          <View style={row}>
            {["date", "time"].map((mode, i) => (
              <B
                key={mode}
                style={{
                  ...row,
                  backgroundColor: paper,
                  padding: 12,
                  borderRadius: 14,
                  flex: 1,
                }}
                on={() => choose(mode)}
              >
                <I n={i ? "clock" : "calendar"} s={17} />
                <T s={14}>
                  {i
                    ? v.time || "Set time"
                    : v.day
                      ? fmt(v.day, {
                          month: "short",
                          day: "numeric",
                          year: "2-digit",
                        })
                      : "Inbox"}
                </T>
              </B>
            ))}
          </View>
          {!!pick && (
            <Picker
              mode={pick}
              themeVariant={dark ? "dark" : "light"}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              value={
                new Date((v.day || date()) + "T" + (v.time || "09:00") + ":00")
              }
              onDismiss={() => choose("")}
              onValueChange={(_, d) => {
                update(
                  pick === "date"
                    ? { day: date(d) }
                    : {
                        time: pad(d.getHours()) + ":" + pad(d.getMinutes()),
                        day: v.day || date(),
                      },
                );
                if (Platform.OS === "android") choose("");
              }}
            />
          )}
          <View style={{ ...row, flexWrap: "wrap" }}>
            <Rail
              items={["Today", "Tomorrow", "Inbox"]}
              value={
                v.day === date()
                  ? "Today"
                  : v.day === shift(date(), 1)
                    ? "Tomorrow"
                    : !v.day
                      ? "Inbox"
                      : ""
              }
              on={(x) => {
                choose("");
                update(
                  x === "Inbox"
                    ? { day: "", time: "" }
                    : { day: shift(date(), x === "Tomorrow" ? 1 : 0) },
                );
              }}
            />
            {!!v.time && (
              <Icon
                label="Clear time"
                n="x-circle"
                on={() => update({ time: "" })}
              />
            )}
          </View>

          <Fold
            name="Project & priority"
            icon="flag"
            detail={
              [
                db.projects.find((p) => p.id === v.p)?.name,
                priority(v) !== "None" ? priority(v) : "",
              ]
                .filter(Boolean)
                .join(" · ") || "None"
            }
          >
            <T b>Priority</T>

            <Choices
              items={["None", "Low", "Medium", "High"]}
              value={priority(v)}
              on={(priority) => update({ priority, star: priority === "High" })}
            />
            <T b>Project</T>
            <View>
              {[{ name: "None", id: "" }, ...db.projects].map((p) => (
                <Line
                  key={p.id}
                  name={p.name}
                  selected={p.id === v.p}
                  on={() => update({ p: p.id })}
                />
              ))}
            </View>
          </Fold>
          {v.slot || v.time ? (
            <Fold
              name="Plan entry"
              icon="layers"
              detail={v.slot || "Task in list"}
            >
              <Choices
                items={["Timeline task", "Note", "Task in list"]}
                value={v.slot || "Task in list"}
                on={(slot) =>
                  update({ slot, done: slot === "Note" ? false : v.done })
                }
              />
            </Fold>
          ) : null}

          <Fold name="Notes" icon="align-left" detail={v.notes?.trim() || ""}>
            <B on={() => expand(true)} style={between}>
              <T b>Expand notes</T>
              <I n="maximize-2" s={18} />
            </B>
            {full && (
              <Modal
                visible
                animationType="slide"
                onRequestClose={() => expand(false)}
              >
                <SafeAreaProvider>
                  <SafeAreaView
                    style={{
                      flex: 1,
                      padding: 20,
                      gap: 16,
                      backgroundColor: paper,
                    }}
                  >
                    <View style={between}>
                      <T b s={22}>
                        Task notes
                      </T>
                      <Chip name="Done" active on={() => expand(false)} />
                    </View>
                    <Input
                      value={v.notes}
                      multiline
                      maxLength={5000}
                      placeholder="Notes"
                      style={{ ...field, flex: 1, textAlignVertical: "top" }}
                      onChangeText={(notes) => update({ notes })}
                    />
                  </SafeAreaView>
                </SafeAreaProvider>
              </Modal>
            )}
            <Input
              placeholder="Notes"
              multiline
              maxLength={5000}
              value={v.notes}
              style={{
                ...field,
                minHeight: 80,
                maxHeight: 240,
                textAlignVertical: "top",
              }}
              onChangeText={(notes) => update({ notes })}
            />
          </Fold>
        </>
      )}
      {(task || habit) && (
        <ScheduleFields v={v} update={update} habit={habit} />
      )}
      {!task && <Decorations {...{ v, habit, update }} />}

      {habit && item.id && (
        <Chip
          name={v.archived ? "Restore habit" : "Archive habit"}
          on={() => save({ ...item, archived: !item.archived, running: 0 })}
        />
      )}

      {!!item.id && (
        <B
          on={() =>
            kind === "project"
              ? remove()
              : ask("Delete this " + kind + "?", remove)
          }
          style={{ ...center, padding: 10 }}
        >
          <T b c={dark ? "#FFA18F" : "#AB3B2B"}>
            Delete {kind}
          </T>
        </B>
      )}
    </Sheet>
  );
}
import { requireOptionalNativeModule } from "expo";

const tabs = ["Today", "Plan", "Focus", "Habits"];
const {
  report,
  medals,
  award,
  widgetData,
  applyWidget,
} = require("./activity");
const isListTask = (t) => !t.slot || t.slot === "Task in list";
function Planner({ initial }) {
  const [prize, celebrate] = useState(null);
  const [mode, setMode] = useState(initial.habitView || "Week"),
    [category, setCategory] = useState("All"),
    [burst, fire] = useState(0);
  const quickDrafts = useRef(new Map());
  const [perfect, setPerfect] = useState(false);
  const [widgetError, setWidgetError] = useState(false);

  useEffect(() => listenSnooze?.(), []);
  const [undo, setUndo] = useState(null);
  useEffect(() => {
    if (!undo) return;
    let id = setTimeout(() => setUndo(null), 7000);
    return () => clearTimeout(id);
  }, [undo]);
  const [minutesText, setMinutesText] = useState("");
  const [db, setDB] = useState(initial),
    [tab, go] = useState(tabs.includes(initial.open) ? initial.open : "Today"),
    [day, setDay] = useState(date()),
    [sheet, show] = useState(null),
    [filter, choose] = useState("Upcoming"),
    [q, search] = useState(""),
    [now, tick] = useState(Date.now()),
    [expanded, toggle] = useState(false),
    [failed, fail] = useState(false);
  const system = useColorScheme(),
    dark =
      db.theme === "Dark" ||
      (!["Dark", "Light"].includes(db.theme) && system === "dark");
  require("./model").locale(languages[db.language] || "en-US");
  const theme = palette(dark, db),
    {
      ink,
      white,
      muted,
      soft,
      teal,
      orange,
      paper,
      colors,
      field,
      line,
      card,
    } = theme;
  const [tour, setTour] = useState(initial.first ? "new" : null);
  const scene = db.focusSky === 1 ? 1 : db.focusSky === 0 ? 0 : dark ? 1 : 0;
  const [immersive, setImmersive] = useState(
    !!initial.end && initial.end > Date.now(),
  );
  const [locked, lock] = useState(null),
    [timeline, switchPlan] = useState(
      initial.open === "Plan" && !!initial.openTimeline,
    );
  const today = date(new Date(now)),
    lastDay = useRef(today),
    scroll = useRef(),
    remaining = left(db, now),
    target = db.tasks.find((t) => t.id === db.target);
  const active = db.habits.filter((h) => !h.archived);
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 30 && Math.abs(g.dx) > 2 * Math.abs(g.dy),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) < 48) return;
      const names = ["Measure", "Tick", "Weekly"];
      const idx = names.indexOf(mode);
      setMode(
        names[
          Math.max(0, Math.min(2, (idx < 0 ? 2 : idx) + (g.dx < 0 ? 1 : -1)))
        ],
      );
    },
  });
  const visible = active.filter(
    (h) => category === "All" || h.category === category,
  );
  const listTasks = db.tasks.filter(isListTask);
  const feedback = (all = false) => {
    if (db.confetti !== false) fire(Date.now());
    playCue(db, all);
  };
  const checkPerfect = (tasks) => {
    const items = tasks.filter((t) => t.day === today && t.slot !== "Note");
    if (
      items.length &&
      items.every((t) => t.done) &&
      db.tasks.some((t) => t.day === today && !t.done && t.slot !== "Note")
    ) {
      setPerfect(true);
      feedback(true);
    }
  };
  const patch = (o) => {
      if (o.tasks || o.habits || o.projects) setUndo(null);
      setDB((prev) => ({ ...prev, ...o, rev: uid() }));
    },
    close = () => show(null);
  const current = useRef(db);
  current.current = db;
  useEffect(() => {
    // Retire saved endpoint credentials without contacting the old server.
    SecureStore.deleteItemAsync?.("daymark.cloud")?.catch(() => {});
  }, []);
  useEffect(() => {
    if (!widget || locked !== false) return;
    function pull() {
      try {
        const events = JSON.parse(widget.pending());
        if (
          !events.length ||
          events.at(-1).seq <= (current.current.widgetSeq || 0)
        )
          return;
        const result = applyWidget(current.current, events, date());
        if (result.next !== current.current) {
          current.current = result.next;
          setDB(result.next);
          setUndo(null);
          if (result.prize) celebrate(result.prize);
        }
      } catch {
        setWidgetError(true);
      }
    }
    pull();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        pull();
        schedule(current.current).catch(() => {});
      }
    });
    const id = setInterval(() => {
      if (AppState.currentState === "active") pull();
    }, 1200);
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [locked]);
  useEffect(() => {
    let id = setInterval(() => tick(Date.now()), db.end ? 500 : 30000),
      sub = AppState.addEventListener("change", () => tick(Date.now()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [db.end]);
  useEffect(() => {
    if (day === lastDay.current) setDay(today);
    lastDay.current = today;
  }, [today]);
  useEffect(() => {
    let active = true;
    AsyncStorage.setItem(key, JSON.stringify(db))
      .then(async () => {
        if (!active) return;
        fail(false);
        if (widget)
          try {
            const pin = await SecureStore.getItemAsync(pinKey);
            if (!active) return;
            await widget.publish(
              widgetData(db, today, !!pin),
              dark,
              db.widgetSeq || 0,
            );
            setWidgetError(false);
          } catch {
            setWidgetError(true);
          }
      })
      .catch(() => fail(true));
    return () => {
      active = false;
    };
  }, [db, dark, today, locked]);
  useEffect(() => {
    schedule(db).catch(() => {
      if (db.alerts) {
        patch({ alerts: false });
        Alert.alert("Reminders unavailable", "Check notification permissions.");
      }
    });
  }, [db, today]);
  useEffect(() => {
    if (db.end && remaining === 0) {
      patch({
        sessions: [...db.sessions, date(new Date(db.end))],
        end: 0,
        left: db.minutes * 60,
      });
      touch();
      setImmersive(false);
      Alert.alert("Session complete", "Time for a break.");
    }
  }, [remaining, db.end]);
  useEffect(() => {
    let active = true;
    const check = () =>
      SecureStore.getItemAsync(pinKey)
        .then((x) => {
          if (active) lock(!!x);
        })
        .catch(() => lock(true));
    check();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background") {
        check();
      }
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (
      db.roll &&
      db.tasks.some(
        (t) => t.slot !== "Note" && !t.done && t.day && t.day < today,
      )
    )
      patch({
        tasks: db.tasks.map((t) =>
          t.slot !== "Note" && !t.done && t.day && t.day < today
            ? { ...t, day: today }
            : t,
        ),
      });
  }, [db.roll, today]);
  const navigate = (t) => {
    if (t === "Today") setDay(today);
    go(t);
    switchPlan(false);
    search("");
    toggle(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const edit = (kind, item) =>
    show({
      kind,
      item:
        item ||
        {
          task: {
            name: "",
            p:
              db.projects.find((p) => p.id === filter) &&
              tab === "Plan" &&
              !timeline &&
              !q.trim()
                ? filter
                : "",
            day:
              tab === "Today" || (tab === "Plan" && timeline)
                ? day
                : tab === "Plan" && filter === "Inbox"
                  ? ""
                  : tab === "Plan" && filter === "Upcoming"
                    ? shift(today, 1)
                    : today,
            time: "",
            notes: "",
            remind: db.defaultAlert || "At time",
            done: false,
            star: false,
          },
          project: { name: "", c: db.projects.length % 6 },
          habit: {
            name: "",
            log: [],
            remind: db.defaultAlert || "At time",
            i: db.habits.length % 7,
          },
        }[kind],
    });
  const commit = (v, del = false, removeTasks = false) => {
    const id = v.id || uid();
    const k = sheet.kind + "s",
      o = {
        [k]: del
          ? db[k].filter((x) => x.id !== v.id)
          : v.id
            ? db[k].map((x) => (x.id === v.id ? v : x))
            : [...db[k], { ...v, id }],
      };
    if (del && k === "projects") {
      // Deleting project tasks must never delete notes or hidden timeline entries.
      o.tasks = db.tasks
        .filter((t) => !removeTasks || t.p !== v.id || !isListTask(t))
        .map((t) => (t.p === v.id ? { ...t, p: "" } : t));
      if (db.target && !o.tasks.some((t) => t.id === db.target)) o.target = "";
      choose("All");
    }
    if (del && k === "tasks" && db.target === v.id) o.target = "";
    patch(o);
    if (del)
      setUndo({
        tasks: db.tasks,
        projects: db.projects,
        habits: db.habits,
        target: db.target,
      });
    close();
    if (!del && k === "projects") {
      choose(id);
      navigate("Plan");
      return;
    }
    if (
      !del &&
      k === "tasks" &&
      tab === "Plan" &&
      !timeline &&
      !q.trim() &&
      isListTask(v) &&
      db.projects.some((p) => p.id === v.p) &&
      (v.p === filter || !v.id)
    ) {
      choose(v.p);
      return;
    }
    if (
      !del &&
      k === "tasks" &&
      (timeline || v.slot || (tab === "Plan" && filter === "Dates"))
    )
      return;
    if (k === "habits" && !del) {
      setCategory("All");
      if (
        (mode === "Measure" && !numeric(v)) ||
        (mode === "Tick" && numeric(v))
      )
        setMode("Week");
    }
    if (!del && k === "tasks") {
      if (!v.day) {
        navigate("Plan");
        choose("Inbox");
      } else if (tab === "Today" || !v.id) {
        navigate("Today");
        setDay(v.day);
      }
    }
  };
  const updateTask = (t, o) => {
    touch();
    const tasks = finish(db.tasks, t, o);
    if (o.done) checkPerfect(tasks);
    patch({ tasks });
  };
  const focus = (t) => {
    const start = () => {
      tick(Date.now());
      patch({
        target: t.id,
        end: Date.now() + db.minutes * 60000,
        left: db.minutes * 60,
      });
      navigate("Focus");
      setImmersive(true);
    };
    if (db.end || db.left < db.minutes * 60) {
      if (t.id === db.target) {
        navigate("Focus");
        setImmersive(true);
        return;
      }
      ask("Replace the current session?", start, "Start new");
    } else start();
  };
  const reset = (minutes = db.minutes) =>
    patch({ minutes, left: minutes * 60, end: 0 });
  const toggleTimer = () => {
    const n = Date.now();
    tick(n);
    touch();
    if (db.end) {
      if (left(db, n)) patch({ left: left(db, n), end: 0 });
    } else {
      patch({ end: n + db.left * 1000 });
      setImmersive(true);
    }
  };
  const sessions = db.sessions.filter((d) => d === today).length;
  const taskRow = (t) => {
    const p = db.projects.find((x) => x.id === t.p);
    return (
      <View
        key={t.id}
        style={{
          ...row,
          gap: 7,
          paddingVertical: 9,
          borderBottomWidth: 1,
          borderColor: line,
        }}
      >
        <Check
          yes={!!t.done}
          on={() => updateTask(t, { done: !t.done })}
          label={(t.done ? "Reopen " : "Complete ") + t.name}
        />
        <B style={{ ...grow, gap: 5 }} on={() => edit("task", t)}>
          <T
            literal
            b
            s={16}
            c={t.done ? muted : ink}
            style={{ textDecorationLine: t.done ? "line-through" : "none" }}
          >
            {t.name}
          </T>
          <View style={{ ...row, flexWrap: "wrap", gap: 6 }}>
            {priority(t) !== "None" && (
              <T s={12} c={teal}>
                {priority(t)}
              </T>
            )}
            {p && (
              <T literal s={12} c={colors[p.c]} b>
                {p.name}
              </T>
            )}
            {tab === "Plan" && (
              <T s={12} c={muted}>
                {t.day
                  ? fmt(t.day, { month: "short", day: "numeric" })
                  : "Inbox"}
              </T>
            )}
            {!!t.notes && <I n="align-left" s={13} c={muted} />}
          </View>
        </B>
        {!!t.subs?.length && (
          <B
            label={"Subtasks for " + t.name}
            style={{ ...row, minHeight: 42, gap: 4 }}
            on={() => show({ kind: "steps", id: t.id })}
          >
            <I n="check-square" c={muted} s={14} />
            <T c={muted} s={12}>
              {t.subs.filter((s) => s.done).length}/{t.subs.length}
            </T>
          </B>
        )}
        {!!t.time && db.showTimes !== false && (
          <T c={muted} s={13}>
            {t.time}
          </T>
        )}
        {!t.done && (
          <Icon
            n="play"
            bg="transparent"
            c={muted}
            size={36}
            label={"Focus on " + t.name}
            on={() => focus(t)}
          />
        )}
      </View>
    );
  };
  const daily = listTasks.filter((t) => t.day === day).sort(order),
    todo = daily.filter((t) => !t.done),
    done = daily.filter((t) => t.done),
    next = todo.find((t) => t.star) || todo[0],
    week = startWeek(day, db.start);
  const project = db.projects.find((p) => p.id === filter);
  const planned = listTasks
    .filter((t) =>
      q.trim()
        ? (
            t.name +
            " " +
            t.notes +
            " " +
            (db.projects.find((p) => p.id === t.p)?.name || "")
          )
            .toLowerCase()
            .includes(q.trim().toLowerCase())
        : filter === "Completed"
          ? t.done
          : filter === "Upcoming"
            ? t.day > today && !t.done
            : filter === "Overdue"
              ? t.day && t.day < today && !t.done
              : filter === "Inbox"
                ? !t.day && !t.done
                : filter === "Priority"
                  ? priority(t) !== "None" && !t.done
                  : filter === "All" || t.p === filter,
    )
    .sort((a, b) =>
      filter === "All"
        ? db.manual
          ? 0
          : rank(b) - rank(a)
        : a.day.localeCompare(b.day) || order(a, b),
    );
  const habitsDone = active.filter((h) => h.log.includes(today)).length;
  const h = db.habits.find((h) => h.id === sheet?.id),
    selected = db.tasks.find((t) => t.id === sheet?.id);
  const logDay = (h, d) => show({ kind: "log", id: h.id, d });
  const saveLog = (value) => {
    const reward = award(
      db.habits.find((x) => x.id === value.id),
      value,
      today,
      db.start,
    );
    value = reward.habit;
    if (reward.prize) celebrate(reward.prize);
    if (
      value.log.includes(today) &&
      !active.find((x) => x.id === value.id)?.log.includes(today)
    )
      feedback(active.every((x) => x.id === value.id || x.log.includes(today)));
    patch({ habits: db.habits.map((x) => (x.id === value.id ? value : x)) });
    close();
  };
  const exportDB = async () => {
    try {
      const f = new File(Paths.cache, "Daymark-" + today + ".json");
      f.create({ overwrite: true });
      f.write(JSON.stringify({ ...db, widgetSeq: undefined }));
      await Sharing.shareAsync(f.uri, {
        mimeType: "application/json",
        UTI: "public.json",
      });
    } catch {
      Alert.alert("Could not share backup");
    }
  };
  const restore = async () => {
    try {
      const res = await Documents.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });
      if (res.canceled) return;
      const data = parse(await new File(res.assets[0].uri).text());
      ask(
        "Replace all planner data with this backup?",
        () => {
          setUndo(null);
          quickDrafts.current.clear();
          setDB({
            ...data,
            widgetSeq: db.widgetSeq,
            rev: uid(),
            first: false,
            alerts: false,
          });
          close();
          choose("Upcoming");
          navigate("Today");
        },
        "Restore",
      );
    } catch {
      Alert.alert("Select a valid Daymark JSON backup");
    }
  };
  if (locked !== false)
    return (
      <Theme.Provider value={theme}>
        <SafeAreaView
          style={{
            ...grow,
            backgroundColor: paper,
            padding: 26,
            justifyContent: "center",
            gap: 20,
          }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              gap: 15,
            }}
          >
            <Art i={12} size={60} />
            <T b s={30}>
              Daymark
            </T>
            {locked ? (
              <Pin locked done={() => lock(false)} />
            ) : (
              <ActivityIndicator />
            )}
          </ScrollView>
        </SafeAreaView>
      </Theme.Provider>
    );
  return (
    <MotionProvider>
      <Theme.Provider value={theme}>
        <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
          <StatusBar style={dark ? "light" : "dark"} />
          {failed && (
            <T c={dark ? "#FFA18F" : "#AB3B2B"}>
              Storage failed. Export your data in settings.
            </T>
          )}
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 35,
              gap: 18,
              maxWidth: 650,
              width: "100%",
              alignSelf: "center",
            }}
          >
            <View style={between}>
              <View style={grow}>
                <T c={muted} s={14}>
                  {fmt(tab === "Today" ? day : today)}
                </T>
                <T style={{ fontFamily: "Extra" }} s={36}>
                  {tab === "Today" && day !== today ? "Schedule" : tab}
                </T>
              </View>
              {tab === "Plan" && !timeline && (
                <Icon
                  n="folder-plus"
                  label="New project"
                  on={() => edit("project")}
                />
              )}
              <Icon
                n="settings"
                label="Settings"
                on={() => show({ kind: "settings" })}
              />
            </View>
            <Reveal key={tab} style={{ gap: 16 }}>
              {tab === "Today" && (
                <>
                  <View style={{ ...row, gap: 3 }}>
                    {Array.from({ length: 7 }, (_, i) => {
                      let d = shift(week, i),
                        a = d === day;
                      return (
                        <B
                          key={d}
                          on={() => setDay(d)}
                          label={fmt(d)}
                          selected={a}
                          style={{
                            ...grow,
                            ...center,
                            gap: 6,
                            backgroundColor: a ? teal : "transparent",
                            borderRadius: 18,
                            paddingVertical: 11,
                          }}
                        >
                          <T b s={12} c={a ? white : muted}>
                            {fmt(d, { weekday: "short" }).slice(0, 2)}
                          </T>
                          <T
                            b
                            s={18}
                            c={a ? white : d === today ? "#BB4617" : ink}
                          >
                            {Number(d.slice(-2))}
                          </T>
                          <View
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: 4,
                              backgroundColor: listTasks.some(
                                (t) => t.day === d && !t.done,
                              )
                                ? a
                                  ? "#FFAF69"
                                  : orange
                                : "transparent",
                            }}
                          />
                        </B>
                      );
                    })}
                  </View>
                  <View style={{ ...between, marginTop: -10 }}>
                    <Icon
                      n="chevron-left"
                      size={36}
                      label="Previous week"
                      on={() => setDay(shift(day, -7))}
                    />
                    <B on={() => setDay(today)}>
                      <T b c={teal} s={13}>
                        {day === today
                          ? fmt(day, { month: "long", year: "numeric" })
                          : "Back to today"}
                      </T>
                    </B>
                    <Icon
                      n="chevron-right"
                      size={36}
                      label="Next week"
                      on={() => setDay(shift(day, 7))}
                    />
                  </View>
                  <View
                    style={{
                      borderRadius: 25,
                      overflow: "hidden",
                      backgroundColor: dark ? paper : "#FFD8A8",
                    }}
                  >
                    <Landscape
                      banner={0}
                      style={{
                        padding: 20,
                        minHeight: 186,
                        justifyContent: "space-between",
                        gap: 27,
                      }}
                    >
                      <View
                        style={{
                          gap: 6,
                          alignItems: "flex-start",
                          width: "68%",
                        }}
                      >
                        <T b s={11} style={{ letterSpacing: 1.6 }}>
                          {next
                            ? "UP NEXT"
                            : daily.length
                              ? "DAY COMPLETE"
                              : "A FRESH START"}
                        </T>
                        <B
                          on={() => (next ? edit("task", next) : edit("task"))}
                        >
                          <T b s={23} numberOfLines={2}>
                            {next?.name ||
                              (daily.length
                                ? "All caught up"
                                : "Plan your day")}
                          </T>
                        </B>
                      </View>
                      <B
                        on={() => (next ? focus(next) : edit("task"))}
                        style={{
                          ...row,
                          alignSelf: "flex-start",
                          backgroundColor: teal,
                          borderRadius: 30,
                          paddingVertical: 13,
                          paddingHorizontal: 19,
                        }}
                      >
                        <I n={next ? "play" : "plus"} c={white} s={16} />
                        <T b c={white} s={14}>
                          {next ? "Start focus" : "New task"}
                        </T>
                      </B>
                    </Landscape>
                  </View>
                  <View style={{ gap: 11 }}>
                    <View style={between}>
                      <T b s={21}>
                        My tasks
                      </T>
                      <T c={muted} s={13}>
                        {done.length} of {daily.length} done
                      </T>
                    </View>
                    <Bar n={done.length} total={daily.length} />
                  </View>
                  <View>
                    {todo.map(taskRow)}
                    {done.length > 0 && (
                      <B
                        on={() => toggle(!expanded)}
                        style={{ ...row, paddingVertical: 17 }}
                      >
                        <I
                          n={expanded ? "chevron-down" : "chevron-right"}
                          s={18}
                        />
                        <T b>Completed · {done.length}</T>
                      </B>
                    )}
                    {expanded && done.map(taskRow)}
                  </View>
                  <B
                    style={{ ...card, ...between }}
                    on={() => navigate("Habits")}
                  >
                    <Art i={7} />
                    <T b style={grow}>
                      Daily habits
                    </T>
                    <T c={teal}>
                      {habitsDone} / {active.length}
                    </T>
                    <I n="chevron-right" s={18} />
                  </B>
                </>
              )}
              {tab === "Plan" && (
                <>
                  <Landscape
                    banner={1}
                    style={{
                      minHeight: 136,
                      padding: 18,
                      borderRadius: 24,
                      gap: 7,
                      justifyContent: "center",
                    }}
                  >
                    <T b s={21}>
                      Your plan
                    </T>
                    <T s={14} style={{ width: "66%" }}>
                      {
                        db.tasks.filter(
                          (t) =>
                            t.day === today && !t.done && t.slot !== "Note",
                        ).length
                      }{" "}
                      tasks left today
                    </T>
                  </Landscape>
                  <Choices
                    items={["Tasks", "Timeline"]}
                    value={timeline ? "Timeline" : "Tasks"}
                    on={(x) => switchPlan(x === "Timeline")}
                  />
                  {timeline ? (
                    <Timeline
                      {...{ db, patch, day, setDay, edit, show, updateTask }}
                    />
                  ) : (
                    <>
                      <Input
                        placeholder="Search all tasks and notes"
                        accessibilityLabel="Find a task"
                        value={q}
                        onChangeText={search}
                        clearButtonMode="while-editing"
                      />
                      <View>
                        <View style={between}>
                          {q.trim() ? (
                            <T b s={20}>
                              Results · {planned.length}
                            </T>
                          ) : (
                            <Selector
                              title={project?.name || filter}
                              label="Filter tasks"
                              count={
                                filter === "Dates"
                                  ? listTasks.filter((t) => t.day).length
                                  : planned.length
                              }
                              on={() => show({ kind: "filters" })}
                            />
                          )}
                          {project && !q.trim() && (
                            <Icon
                              n="edit-2"
                              label="Edit project"
                              on={() => edit("project", project)}
                            />
                          )}
                        </View>

                        {filter === "Dates" && !q.trim() ? (
                          <Agenda
                            patch={patch}
                            {...{ db, edit, taskRow, updateTask, today }}
                            tasks={listTasks}
                          />
                        ) : (filter === "All" || project) && !q.trim() ? (
                          <>
                            {project && !planned.length && (
                              <T s={14} c={muted} style={{ marginBottom: 10 }}>
                                No tasks yet. Add one here or use + for more
                                details.
                              </T>
                            )}
                            <QuickTask
                              key={filter}
                              drafts={quickDrafts.current}
                              scope={filter}
                              day={today}
                              save={(name) =>
                                patch({
                                  tasks: [
                                    ...db.tasks,
                                    {
                                      id: uid(),
                                      name,
                                      day: today,
                                      time: "",
                                      notes: "",
                                      p: project?.id || "",
                                      done: false,
                                      remind: db.defaultAlert || "At time",
                                    },
                                  ],
                                })
                              }
                            />
                            <Grouped
                              key={"group-" + filter}
                              tasks={planned}
                              {...{ db, taskRow, updateTask }}
                            />
                          </>
                        ) : planned.length ? (
                          planned.map(taskRow)
                        ) : (
                          <Empty
                            art={q ? 9 : filter === "Completed" ? 11 : 8}
                            title="Nothing here yet"
                            detail={
                              q
                                ? "Try another search."
                                : "Tap + to capture a task."
                            }
                          />
                        )}
                      </View>
                    </>
                  )}
                </>
              )}
              {tab === "Focus" && (
                <>
                  <B
                    label="Open focus timer"
                    on={() => (db.end ? setImmersive(true) : toggleTimer())}
                    style={{
                      borderRadius: 28,
                      overflow: "hidden",
                      aspectRatio: 1.2,
                      alignItems: "center",
                      backgroundColor: "#182542",
                    }}
                  >
                    <Image
                      source={focusArt[scene]}
                      style={{
                        ...StyleSheet.absoluteFillObject,
                        width: "100%",
                        height: "100%",
                      }}
                    />
                    <View
                      style={{
                        backgroundColor: "#0A183B50",
                        ...StyleSheet.absoluteFillObject,
                      }}
                    />
                    <View style={{ marginTop: "7%", alignItems: "center" }}>
                      <T b s={12} c="#FFE4B7" style={{ letterSpacing: 2 }}>
                        {db.end
                          ? "FOCUSING"
                          : remaining === db.minutes * 60
                            ? "FOCUS SESSION"
                            : "PAUSED"}
                      </T>
                      <T
                        b
                        s={55}
                        c="#FFFFFF"
                        style={{ fontVariant: ["tabular-nums"] }}
                      >
                        {clock(remaining)}
                      </T>
                    </View>
                  </B>
                  <Fold
                    name="Scenery"
                    icon="image"
                    detail={["Sunrise lake", "Aurora cabin"][scene]}
                  >
                    <View style={row}>
                      {["Sunrise lake", "Aurora cabin"].map((name, i) => (
                        <B
                          key={name}
                          selected={scene % 2 === i}
                          style={{
                            ...row,
                            flex: 1,
                            gap: 8,
                            padding: 6,
                            borderRadius: 16,
                            backgroundColor: white,
                            borderWidth: 1.5,
                            borderColor: scene % 2 === i ? teal : line,
                          }}
                          on={() => patch({ focusSky: i })}
                        >
                          <Image
                            source={focusArt[i]}
                            style={{ width: 40, height: 40, borderRadius: 11 }}
                          />
                          <T b s={13} style={grow}>
                            {name}
                          </T>
                        </B>
                      ))}
                    </View>
                  </Fold>
                  <View style={between}>
                    <T b s={19} style={grow}>
                      {target?.name || "Open focus"}
                    </T>
                    <Icon
                      n="list"
                      label="Choose focus task"
                      on={() => show({ kind: "select" })}
                    />
                  </View>
                  <View style={row}>
                    <View style={grow}>
                      <CTA
                        title={
                          db.end
                            ? "Pause"
                            : remaining === db.minutes * 60
                              ? "Start session"
                              : "Resume"
                        }
                        n={db.end ? "pause" : "play"}
                        on={toggleTimer}
                      />
                    </View>
                    <Icon
                      n="rotate-ccw"
                      size={54}
                      label="Reset timer"
                      on={() => reset()}
                    />
                  </View>
                  <Rail
                    items={["5m", "15m", "25m", "45m", "60m", "Custom"]}
                    value={db.minutes + "m"}
                    on={(x) => {
                      if (x === "Custom") {
                        setMinutesText(String(db.minutes));
                        show({ kind: "minutes" });
                        return;
                      }
                      const m = parseInt(x);
                      if (db.end || remaining !== db.minutes * 60)
                        ask("Reset this session?", () => reset(m), "Reset");
                      else reset(m);
                    }}
                  />

                  <View style={{ ...card, ...row }}>
                    <Art i={10} />
                    <T b>
                      {sessions} {sessions === 1 ? "session" : "sessions"} today
                    </T>
                  </View>
                  {target && !target.done && (
                    <CTA
                      title="Complete task"
                      n="check-circle"
                      on={() => updateTask(target, { done: true })}
                    />
                  )}
                </>
              )}
              {tab === "Habits" && (
                <>
                  <Landscape
                    banner={2}
                    style={{
                      ...card,
                      borderWidth: 0,
                      minHeight: 152,
                      justifyContent: "center",
                      backgroundColor: soft,
                    }}
                  >
                    <View style={{ width: "49%", gap: 9 }}>
                      <T b s={20}>
                        Daily progress
                      </T>
                      <T b s={32}>
                        {habitsDone} / {active.length}
                      </T>
                      <Bar n={habitsDone} total={active.length} />
                    </View>
                  </Landscape>
                  <View style={between}>
                    <Selector
                      title={mode === "Week" ? "Last 7 days" : mode}
                      label="Habit views"
                      on={() => show({ kind: "habitViews" })}
                    />
                    <B
                      style={{ ...row, gap: 6, minHeight: 44 }}
                      on={() => show({ kind: "annual" })}
                    >
                      <I n="bar-chart-2" s={17} c={teal} />
                      <T b s={14} c={teal}>
                        Insights
                      </T>
                    </B>
                  </View>
                  {category !== "All" && (
                    <B style={row} on={() => setCategory("All")}>
                      <T s={13} c={teal}>
                        {category}
                      </T>
                      <I n="x" s={15} />
                    </B>
                  )}

                  <View
                    style={{ gap: 14 }}
                    {...(mode === "Measure" ? {} : swipe.panHandlers)}
                  >
                    {mode === "Grid" ? (
                      <Grid
                        db={{ ...db, habits: visible }}
                        {...{ show, today }}
                      />
                    ) : mode === "Tick" || mode === "Measure" ? (
                      <HabitPanels
                        {...{
                          mode,
                          db,
                          visible,
                          show,
                          saveLog,
                          logDay,
                          today,
                          edit,
                        }}
                      />
                    ) : (
                      visible.map((h) => {
                        const change = (d) => {
                          touch();
                          if ((h.type && h.type !== "Check") || d !== today)
                            return logDay(h, d);
                          saveLog(
                            recordHabit(
                              h,
                              d,
                              h.log.includes(d) ? 0 : 1,
                              h.journal?.[d] || "",
                            ),
                          );
                        };
                        const c = colors[(h.color ?? h.i) % colors.length],
                          info = stats(h, today, db.start);
                        return (
                          <View key={h.id} style={card}>
                            <View style={row}>
                              <B
                                style={{ ...row, ...grow }}
                                on={() =>
                                  show({ kind: "habitActions", id: h.id })
                                }
                              >
                                <View
                                  style={{
                                    ...center,
                                    backgroundColor: c + "16",
                                    width: 44,
                                    height: 44,
                                    borderRadius: 15,
                                  }}
                                >
                                  {h.icon ? (
                                    <I n={h.icon} c={c} />
                                  ) : h.emoji ? (
                                    <T s={24}>{h.emoji}</T>
                                  ) : (
                                    <Art i={h.i} />
                                  )}
                                </View>
                                <View style={grow}>
                                  <T literal b s={17}>
                                    {h.name}
                                  </T>
                                  <T s={13} c={muted}>
                                    {info.chain}{" "}
                                    {(h.weekly || 7) < 7 ? "week" : "day"}{" "}
                                    streak
                                    {h.category ? " · " + h.category : ""}
                                    {mode === "Weekly"
                                      ? " · " + weekSummary(h, today, db.start)
                                      : ""}
                                    {h.running ? " · Timing" : ""}
                                  </T>
                                </View>
                              </B>
                              <Check
                                label={"Log " + h.name}
                                yes={h.log.includes(today)}
                                on={() => change(today)}
                              />
                            </View>
                            {numeric(h) && (
                              <T c={teal} s={13}>
                                {habitValue(h, today)} / {h.goal}{" "}
                                {h.unit || "units"}
                              </T>
                            )}

                            <View style={{ ...row, gap: 3 }}>
                              {Array.from({ length: 7 }, (_, i) => {
                                const d =
                                    mode === "Weekly"
                                      ? shift(startWeek(today, db.start), i)
                                      : shift(today, i - 6),
                                  yes = h.log.includes(d);
                                return (
                                  <B
                                    key={d}
                                    label={fmt(d)}
                                    selected={yes}
                                    style={{
                                      ...center,
                                      ...grow,
                                      gap: 6,
                                      paddingVertical: 6,
                                    }}
                                    on={() => d <= today && change(d)}
                                  >
                                    <T s={12} c={muted}>
                                      {fmt(d, { weekday: "short" })[0]}
                                    </T>
                                    <View
                                      style={{
                                        ...center,
                                        width: 29,
                                        height: 29,
                                        backgroundColor: yes ? c : paper,
                                        borderRadius: 11,
                                        borderWidth: d === today ? 1 : 0,
                                        borderColor: c,
                                      }}
                                    >
                                      {mode === "Weekly" &&
                                      numeric(h) &&
                                      d <= today ? (
                                        <T s={11} c={yes ? white : ink}>
                                          {habitValue(h, d)}
                                        </T>
                                      ) : yes ? (
                                        <I n="check" c={white} s={16} />
                                      ) : (
                                        <T s={12}>{Number(d.slice(-2))}</T>
                                      )}
                                    </View>
                                  </B>
                                );
                              })}
                            </View>
                          </View>
                        );
                      })
                    )}
                  </View>
                  {!active.length && (
                    <Empty
                      art={7}
                      title="Start small"
                      detail="Add one thing you want to do every day."
                    />
                  )}
                </>
              )}
            </Reveal>
          </ScrollView>
          {prize && !sheet && (
            <Celebration prize={prize} close={() => celebrate(null)} />
          )}
          {widgetError && <T>Widget update failed. Reopen Daymark to retry.</T>}
          {undo && (
            <View style={{ ...between, padding: 13, backgroundColor: soft }}>
              <T>Deleted</T>
              <Chip
                name="Undo"
                active
                on={() => {
                  patch(undo);
                  setUndo(null);
                }}
              />
            </View>
          )}
          {tab !== "Focus" && !!db.end && (
            <B
              on={() => {
                navigate("Focus");
                setImmersive(true);
              }}
              style={{
                ...row,
                backgroundColor: ink,
                padding: 14,
                paddingHorizontal: 22,
              }}
            >
              <I n="clock" s={18} c={white} />
              <T b c={white} numberOfLines={1} style={grow}>
                {target?.name || "Focusing"}
              </T>
              <T b c={white}>
                {clock(remaining)}
              </T>
            </B>
          )}
          <View
            style={{
              ...row,
              gap: 2,
              paddingVertical: 10,
              paddingHorizontal: 8,
              borderTopWidth: 1,
              borderColor: line,
              backgroundColor: white,
            }}
          >
            {tabs.map((t, i) => (
              <React.Fragment key={t}>
                {i === 2 && (
                  <Icon
                    n="plus"
                    bg={orange}
                    size={54}
                    c="#112F2E"
                    label={tab === "Habits" ? "Add habit" : "Add task"}
                    on={() => edit(tab === "Habits" ? "habit" : "task")}
                  />
                )}
                <B
                  style={{ ...grow, ...center, gap: 5, paddingVertical: 4 }}
                  on={() => navigate(t)}
                  selected={t === tab}
                >
                  <Pulse
                    active={t === tab}
                    style={{ opacity: t === tab ? 1 : 0.62 }}
                  >
                    <Art i={12 + i} size={26} />
                  </Pulse>

                  <T b={t === tab} s={12} c={t === tab ? teal : muted}>
                    {t}
                  </T>
                </B>
              </React.Fragment>
            ))}
          </View>
          {!!burst && <MotionConfetti key={burst} />}
          {perfect && !sheet && !prize && (
            <Perfect
              {...{ db, today }}
              close={() => setPerfect(false)}
              edit={() => {
                setPerfect(false);
                navigate("Plan");
                setDay(today);
                switchPlan(true);
              }}
            />
          )}
          {sheet?.kind === "habitActions" && h && (
            <Sheet title={h.name} close={close}>
              <View>
                <Line
                  name="Log & notes"
                  icon="edit-3"
                  on={() => logDay(h, today)}
                />
                <Line
                  name="Habit insights"
                  icon="bar-chart-2"
                  on={() => show({ kind: "insights", id: h.id })}
                />
                <Line
                  name="Edit habit"
                  icon="sliders"
                  on={() => edit("habit", h)}
                />
                {numeric(h) && !h.running && habitValue(h, today) > 0 && (
                  <Line
                    name="Reset today"
                    icon="rotate-ccw"
                    on={() =>
                      ask(
                        "Reset today’s amount?",
                        () =>
                          saveLog(
                            recordHabit(h, today, 0, h.journal?.[today] || ""),
                          ),
                        "Reset",
                      )
                    }
                  />
                )}
              </View>
            </Sheet>
          )}
          {sheet?.kind === "filters" && (
            <Sheet title="Task lists" close={close}>
              <View>
                {[
                  "Upcoming",
                  "Inbox",
                  "Overdue",
                  "Priority",
                  "Dates",
                  "Completed",
                  "All",
                ].map((x, i) => (
                  <Line
                    key={x}
                    name={x}
                    icon={
                      [
                        "sunrise",
                        "inbox",
                        "alert-circle",
                        "flag",
                        "calendar",
                        "check-circle",
                        "layers",
                      ][i]
                    }
                    selected={filter === x}
                    on={() => {
                      choose(x);
                      close();
                    }}
                  />
                ))}
              </View>
              {!!db.projects.length && (
                <>
                  <SectionTitle>Projects</SectionTitle>
                  <View>
                    {db.projects.map((p) => (
                      <Line
                        key={p.id}
                        icon="folder"
                        name={p.name}
                        selected={filter === p.id}
                        on={() => {
                          choose(p.id);
                          close();
                        }}
                      />
                    ))}
                  </View>
                </>
              )}
              <Line
                name="Reorder tasks"
                icon="move"
                on={() => show({ kind: "tasksOrder" })}
              />
            </Sheet>
          )}
          {sheet?.kind === "habitViews" && (
            <Sheet title="Habit views" close={close}>
              <View>
                {["Week", "Weekly", "Measure", "Tick", "Grid"].map((x, i) => (
                  <Line
                    key={x}
                    icon={
                      [
                        "clock",
                        "calendar",
                        "bar-chart",
                        "check-circle",
                        "grid",
                      ][i]
                    }
                    name={x === "Week" ? "Last 7 days" : x}
                    detail={i === 1 ? "Calendar week" : undefined}
                    selected={mode === x}
                    on={() => {
                      setMode(x);
                      close();
                    }}
                  />
                ))}
              </View>
              {active.some((h) => h.category) && (
                <Fold name="Category" icon="tag" detail={category}>
                  {[
                    "All",
                    ...new Set(active.map((h) => h.category).filter(Boolean)),
                  ].map((x) => (
                    <Line
                      key={x}
                      name={x}
                      selected={category === x}
                      on={() => {
                        setCategory(x);
                        close();
                      }}
                    />
                  ))}
                </Fold>
              )}
              <View>
                <Line
                  name="Reorder habits"
                  icon="move"
                  on={() => show({ kind: "habitsOrder" })}
                />
                <Line
                  name="Archived habits"
                  icon="archive"
                  on={() => show({ kind: "archive" })}
                />
              </View>
            </Sheet>
          )}
          {sheet?.kind === "archive" && (
            <Sheet title="Archived habits" close={close}>
              <Archive {...{ db, patch }} />
            </Sheet>
          )}
          {["tasksOrder", "habitsOrder"].includes(sheet?.kind) && (
            <Sheet title="Reorder" close={close}>
              {sheet.kind === "tasksOrder" ? (
                <Reorder
                  items={listTasks}
                  save={(tasks) =>
                    patch({
                      tasks: [
                        ...tasks,
                        ...db.tasks.filter((t) => !listTasks.includes(t)),
                      ],
                      manual: true,
                    })
                  }
                />
              ) : (
                <Reorder
                  items={db.habits}
                  save={(habits) => patch({ habits })}
                />
              )}
            </Sheet>
          )}
          {sheet?.kind === "steps" && selected && (
            <Sheet title={selected.name} close={close}>
              {selected.subs.map((s, i) => (
                <View key={i} style={row}>
                  <Check
                    label={s.name}
                    yes={s.done}
                    on={() => {
                      const subs = selected.subs.map((x, j) =>
                        j === i ? { ...x, done: !x.done } : x,
                      );
                      updateTask(selected, {
                        subs,
                        done: subs.every((x) => x.done),
                      });
                    }}
                  />
                  <T literal style={grow}>
                    {s.name}
                  </T>
                </View>
              ))}
            </Sheet>
          )}
          {sheet?.kind === "hours" && <Hours {...{ db, patch, close }} />}
          {sheet?.kind === "gap" && (
            <Sheet title={"Free at " + timeOf(sheet.b.at)} close={close}>
              <T>{sheet.b.duration} minutes available</T>
              {db.tasks
                .filter(
                  (t) =>
                    !t.done &&
                    !t.time &&
                    Number(t.duration || 30) <= sheet.b.duration,
                )
                .map((t) => (
                  <Line
                    icon="check-square"
                    key={t.id}
                    name={t.name}
                    on={() => {
                      updateTask(t, {
                        day: sheet.day,
                        time: timeOf(sheet.b.at),
                      });
                      close();
                    }}
                  />
                ))}
              {["Timeline task", "Note"].map((slot) => (
                <Line
                  icon={slot === "Note" ? "file-text" : "clock"}
                  key={slot}
                  name={slot}
                  on={() =>
                    edit("task", {
                      name: "",
                      p: "",
                      notes: "",
                      slot,
                      day: sheet.day,
                      time: timeOf(sheet.b.at),
                      duration: Math.min(60, sheet.b.duration),
                      remind: "Off",
                    })
                  }
                />
              ))}
              <CTA
                title="New task here"
                on={() =>
                  edit("task", {
                    name: "",
                    notes: "",
                    day: sheet.day,
                    time: timeOf(sheet.b.at),
                    p: "",
                    duration: Math.min(sheet.b.duration, 30),
                  })
                }
              />
            </Sheet>
          )}
          {sheet?.kind === "log" && h && (
            <Log h={h} d={sheet.d} save={saveLog} close={close} />
          )}
          {sheet?.kind === "annual" && (
            <YearInsights
              db={{ ...db, habits: active }}
              today={today}
              close={close}
              open={logDay}
            />
          )}
          {sheet?.kind === "insights" && h && (
            <Insights
              editHabit={() => edit("habit", h)}
              h={h}
              today={today}
              start={db.start}
              close={close}
              open={(d) => logDay(h, d)}
            />
          )}
          {sheet?.kind === "minutes" && (
            <Sheet title="Session length" close={close}>
              <Input
                accessibilityLabel="Minutes"
                value={minutesText}
                keyboardType="number-pad"
                maxLength={3}
                onChangeText={setMinutesText}
              />
              <T c={muted}>
                Choose 1 to 120 minutes. This resets the current timer.
              </T>
              <CTA
                title="Set minutes"
                on={() => {
                  let n = Number(minutesText);
                  if (Number.isInteger(n) && n > 0 && n <= 120) {
                    reset(n);
                    close();
                  } else Alert.alert("Enter 1 to 120 minutes");
                }}
              />
            </Sheet>
          )}
          {sheet?.item && (
            <Editor
              enableAlerts={() => patch({ alerts: true })}
              {...sheet}
              db={db}
              close={close}
              save={commit}
              remove={() =>
                sheet.kind === "project"
                  ? Alert.alert(
                      "Project tasks",
                      "Keep the list tasks without a project, or delete them? Timeline-only entries and notes are always kept.",
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Keep tasks",
                          onPress: () => commit(sheet.item, true),
                        },
                        {
                          text: "Delete tasks",
                          style: "destructive",
                          onPress: () => commit(sheet.item, true, true),
                        },
                      ],
                    )
                  : commit(sheet.item, true)
              }
            />
          )}
          {sheet?.kind === "select" && (
            <Sheet title="Focus on" close={close}>
              {[
                { id: "", name: "Open focus" },
                ...listTasks.filter((t) => !t.done),
              ].map((t) => (
                <Line
                  key={t.id}
                  selected={db.target === t.id}
                  name={t.name}
                  on={() => {
                    patch({ target: t.id });
                    close();
                  }}
                />
              ))}
            </Sheet>
          )}
          {sheet?.kind === "settings" && (
            <Sheet
              title={sheet.section || "Settings"}
              close={close}
              back={
                sheet.section ? () => show({ kind: "settings" }) : undefined
              }
            >
              <Reveal key={sheet.section || "index"} style={{ gap: 14 }}>
                {!sheet.section && (
                  <SettingsIndex
                    db={db}
                    select={(section) => show({ kind: "settings", section })}
                  />
                )}
                {["Appearance", "Planner", "App lock", "About"].includes(
                  sheet.section,
                ) && (
                  <>
                    <Preferences
                      section={sheet.section}
                      db={db}
                      patch={patch}
                      replay={() => {
                        close();
                        setTour("replay");
                      }}
                    />
                  </>
                )}
                {sheet.section === "Daily reminders" && (
                  <>
                    <View style={between}>
                      <T b style={grow}>
                        Local reminders
                      </T>
                      <Switch
                        value={!!db.alerts}
                        onValueChange={async (a) => {
                          if (!a) return patch({ alerts: false });
                          if (await requestAlerts()) patch({ alerts: true });
                          else
                            Alert.alert(
                              "Allow notifications in device settings",
                            );
                        }}
                      />
                    </View>
                    <T s={13} c={muted}>
                      Get alerts for timed habits, tasks and focus sessions. Use
                      the notification action to snooze.
                    </T>
                    <T b>Default reminder</T>
                    <Choices
                      items={["Off", "At time", "5m", "15m", "1h", "1d"]}
                      value={db.defaultAlert || "At time"}
                      on={(defaultAlert) => patch({ defaultAlert })}
                    />
                  </>
                )}
                {sheet.section && (
                  <MoreSettings section={sheet.section} {...{ db, patch }} />
                )}
                {sheet.section === "Backup" && (
                  <>
                    <T c={muted}>
                      Your data lives on this device. Save a copy before
                      uninstalling. Restoring a backup replaces your data and
                      turns off reminders.
                    </T>
                    <CTA title="Export JSON backup" n="share" on={exportDB} />
                    <CTA
                      title="Restore backup"
                      n="download"
                      bg={ink}
                      on={restore}
                    />
                  </>
                )}
              </Reveal>
            </Sheet>
          )}
          {immersive && (
            <SessionScreen
              running={!!db.end}
              remaining={remaining}
              total={db.minutes * 60}
              artwork={focusArt[scene]}
              music={!!db.focusMusic}
              toggleMusic={() => patch({ focusMusic: !db.focusMusic })}
              toggleTimer={toggleTimer}
              minimize={() => setImmersive(false)}
            />
          )}
          {tour && (
            <Tour
              replay={tour === "replay"}
              patch={patch}
              finish={() => {
                if (tour === "new") patch({ first: false });
                setTour(null);
              }}
            />
          )}
        </SafeAreaView>
      </Theme.Provider>
    </MotionProvider>
  );
}
export default function App() {
  const [fonts, error] = useFonts({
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
  });
  const [data, set] = useState(null),
    [problem, fail] = useState(false);
  function load() {
    fail(false);
    AsyncStorage.getItem(key)
      .then((raw) => set(raw ? parse(raw) : { ...seed(), first: true }))
      .catch(() => fail(true));
  }
  useEffect(load, []);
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

function Tour({ replay, finish, patch }) {
  const { dark, paper, teal, muted } = useTheme(),
    [page, set] = useState(0);
  const [title, body] = [
    [
      "Welcome to Daymark",
      "Give your tasks, focus sessions and daily habits a place of their own.",
    ],
    [
      "Make room in your day",
      "Put a task in your inbox. When you find a free stretch on your timeline, tap to schedule it.",
    ],
    [
      "One task at a time",
      "Tap play beside a task to start a focus session. Your timer keeps going when you put the phone down.",
    ],
    [
      "Grow a little each day",
      "Count pages, time a walk or check off a daily ritual. A weekly goal leaves room for rest days.",
    ],
  ][page];
  return (
    <Modal
      visible
      onRequestClose={() => (page ? set(page - 1) : finish(false))}
    >
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
          <StatusBar style={dark ? "light" : "dark"} />
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              padding: 22,
              gap: 19,
              maxWidth: 530,
              width: "100%",
              alignSelf: "center",
            }}
          >
            <View style={between}>
              <View style={row}>
                {page > 0 && (
                  <Icon n="arrow-left" label="Back" on={() => set(page - 1)} />
                )}
                <T b s={21}>
                  Daymark
                </T>
              </View>
              <View style={row}>
                <Icon
                  n={dark ? "sun" : "moon"}
                  label="Change appearance"
                  on={() => patch({ theme: dark ? "Light" : "Dark" })}
                />
                {page < 3 && (
                  <B on={() => finish(false)}>
                    <T b c={teal}>
                      Skip
                    </T>
                  </B>
                )}
              </View>
            </View>
            <Slice
              style={{ width: "100%", aspectRatio: 1, borderRadius: 32 }}
              bleed={1.3}
              source={
                dark
                  ? require("./assets/tourNight.png")
                  : require("./assets/tourDay.png")
              }
              rows={2}
              cols={2}
              index={page}
            />
            <View style={row}>
              {[0, 1, 2, 3].map((i) => (
                <B
                  key={i}
                  on={() => set(i)}
                  label={"Page " + (i + 1)}
                  style={{
                    height: 7,
                    width: page === i ? 31 : 9,
                    borderRadius: 6,
                    backgroundColor: page === i ? teal : muted + "45",
                  }}
                />
              ))}
            </View>
            <T b s={32}>
              {title}
            </T>
            <T c={muted} s={17} style={{ lineHeight: 25 }}>
              {body}
            </T>
            <View style={grow} />
            <CTA
              title={
                page === 3
                  ? replay
                    ? "Return to planner"
                    : "Start fresh"
                  : "Continue"
              }
              n="arrow-right"
              on={() => (page === 3 ? finish(false) : set(page + 1))}
            />
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
const pinKey = "daymark.pin";
const focusArt = [
  require("./assets/focusLake.png"),
  require("./assets/focusAurora.png"),
];
function SessionScreen({
  running,
  remaining,
  total,
  artwork,
  music,
  toggleMusic,
  toggleTimer,
  minimize,
}) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.81, height * 0.48, 365);
  const elapsed = 1 - remaining / total;
  const reduced = React.useContext(Reduced);
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!running || reduced) return;
    const animation = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(pulse, {
            toValue,
            duration: 3600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ),
      ),
    );
    animation.start();
    return () => animation.stop();
  }, [running, reduced, pulse]);
  useEffect(() => {
    if (!running || !music) return;
    const player = createAudioPlayer(require("./assets/drift.m4a"));
    player.loop = true;
    player.volume = 0.48;
    if (AppState.currentState !== "background") player.play();
    const sub = AppState.addEventListener("change", (state) =>
      state === "active" ? player.play() : player.pause(),
    );
    return () => {
      sub.remove();
      player.remove();
    };
  }, [running, music]);
  const glass = {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#FFFFFF52",
    backgroundColor: "#10243E66",
  };
  return (
    <Modal
      visible
      animationType={reduced ? "none" : "fade"}
      onRequestClose={minimize}
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: "#10243E" }}>
        <StatusBar hidden />
        <Image
          source={artwork}
          resizeMode="cover"
          style={{
            ...StyleSheet.absoluteFillObject,
            width: "100%",
            height: "100%",
          }}
        />
        <SafeAreaView style={{ flex: 1, padding: 18, alignItems: "center" }}>
          <View style={{ ...between, width: "100%" }}>
            <B label="Minimize timer" on={minimize} style={glass}>
              <I n="chevron-down" c="#FFFFFF" />
            </B>
            <B
              label={music ? "Turn music off" : "Turn music on"}
              selected={music}
              on={toggleMusic}
              style={{
                ...glass,
                backgroundColor: music ? "#FFF7E2" : glass.backgroundColor,
              }}
            >
              <I
                n={music ? "music" : "volume-x"}
                c={music ? "#153044" : "#FFFFFF"}
              />
            </B>
          </View>
          <View style={{ flex: 0.28 }} />
          <View
            style={{
              width: size,
              height: size,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: size / 2,
              backgroundColor: "#0A183B45",
              borderWidth: 1,
              borderColor: "#FFFFFF33",
            }}
          >
            <Animated.View
              style={{
                position: "absolute",
                width: size,
                height: size,
                borderRadius: size / 2,
                borderWidth: 1,
                borderColor: "#FFF6CF77",
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.25, 0.8],
                }),
                transform: [
                  {
                    scale: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.055],
                    }),
                  },
                ],
              }}
            />
            {Array.from({ length: 90 }, (_, i) => (
              <View
                key={i}
                pointerEvents="none"
                style={{
                  position: "absolute",
                  height: size - 20,
                  width: 3,
                  transform: [{ rotate: i * 4 + "deg" }],
                }}
              >
                <View
                  style={{
                    width: i % 5 ? 2 : 3,
                    height: i % 5 ? 6 : 12,
                    borderRadius: 2,
                    backgroundColor:
                      i / 90 < elapsed
                        ? "#FFE1A2"
                        : i % 5
                          ? "#FFFFFF50"
                          : "#FFFFFFAB",
                  }}
                />
              </View>
            ))}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                height: size - 14,
                width: 10,
                transform: [{ rotate: elapsed * 360 + "deg" }],
              }}
            >
              <View
                style={{
                  height: 10,
                  width: 10,
                  borderRadius: 5,
                  backgroundColor: "#FFE4AA",
                  borderWidth: 1,
                  borderColor: "#FFFFFF",
                }}
              />
            </View>
            <T b s={12} c="#FFEDCA" style={{ letterSpacing: 3 }}>
              {running ? "FOCUS" : "PAUSED"}
            </T>
            <T
              b
              s={size * 0.21}
              c="#FFFFFF"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                maxWidth: "75%",
                fontVariant: ["tabular-nums"],
                letterSpacing: -2,
              }}
            >
              {clock(remaining)}
            </T>
            <B
              label={running ? "Pause" : "Resume"}
              on={toggleTimer}
              style={{ ...glass, backgroundColor: "#FFFFFF30" }}
            >
              <I n={running ? "pause" : "play"} c="#FFFFFF" />
            </B>
          </View>
          <View style={{ flex: 1 }} />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function InsightPanel({ cells, choose, selected }) {
  const [range, setRange] = useState(7);
  const period = cells.slice(-range);
  const done = period.reduce((n, x) => n + x.done, 0);
  const possible = period.reduce((n, x) => n + x.n, 0);
  const { teal, soft, muted, card } = useTheme();
  return (
    <View style={{ ...card, gap: 14 }}>
      <View style={{ ...between, flexWrap: "wrap" }}>
        <T b s={18}>
          Completion
        </T>
        <View style={{ ...row, gap: 4 }}>
          {[7, 14, 30].map((d) => (
            <Chip
              key={d}
              name={d + "d"}
              active={range === d}
              on={() => {
                setRange(d);
                if (selected < cells.at(-d).d) choose(cells.at(-1).d);
              }}
            />
          ))}
        </View>
      </View>
      <View
        style={{
          backgroundColor: "#103E41",
          padding: 17,
          borderRadius: 20,
          gap: 8,
        }}
      >
        <View style={between}>
          <T b s={39} c="#FFFFFF">
            {possible ? Math.round((100 * done) / possible) + "%" : "—"}
          </T>
          <View style={{ alignItems: "flex-end", flex: 1 }}>
            <T b c="#B4F0CF">
              {done} of {possible}
            </T>
            <T s={12} c="#D1E6E3">
              goals met
            </T>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: range === 30 ? 2 : 5 }}>
          {period.map((x) => (
            <Pressable
              key={x.d}
              accessibilityRole="button"
              accessibilityLabel={"Inspect " + x.d}
              onPress={() => choose(x.d)}
              style={{
                flex: 1,
                height: 84,
                justifyContent: "flex-end",
                backgroundColor: "#FFFFFF14",
                borderRadius: 7,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: x.n ? Math.round((84 * x.done) / x.n) : 0,
                  backgroundColor: x.d === selected ? "#FFD495" : "#89DAB8",
                  borderRadius: 6,
                }}
              />
              {x.d === selected && (
                <View
                  style={{
                    ...StyleSheet.absoluteFillObject,
                    borderWidth: 1,
                    borderRadius: 7,
                    borderColor: "#FFD495",
                  }}
                />
              )}
            </Pressable>
          ))}
        </View>
        <View style={between}>
          <T s={12} c="#D1E6E3">
            {fmt(period[0].d, { month: "short", day: "numeric" })}
          </T>
          <T s={12} c="#D1E6E3">
            Today
          </T>
        </View>
      </View>
      {period
        .filter((x) => x.d === selected)
        .map((x) => (
          <View
            key={x.d}
            style={{
              ...between,
              backgroundColor: soft,
              borderRadius: 13,
              padding: 12,
            }}
          >
            <T b s={14} c={teal}>
              {fmt(x.d, { weekday: "short", month: "short", day: "numeric" })}
            </T>
            <T s={13} c={muted}>
              {x.n ? x.done + " of " + x.n + " met" : "No goals"}
            </T>
          </View>
        ))}
    </View>
  );
}

function Pin({ locked = false, done }) {
  const { soft, teal, ink } = useTheme();
  useEffect(() => {
    Keyboard.dismiss();
  }, []);
  const [pin, set] = useState(""),
    [confirm, setConfirm] = useState(""),
    [msg, say] = useState(""),
    [tries, count] = useState(0),
    [wait, delay] = useState(0);
  const verify = async () => {
    if (Date.now() < wait) return say("Please wait 30 seconds.");
    try {
      const existing = await SecureStore.getItemAsync(pinKey);
      if (!/^\d{4}$/.test(pin)) return say("Enter four digits.");
      if (existing && pin !== existing) {
        set("");
        count(tries + 1);
        if (tries >= 4) {
          delay(Date.now() + 30000);
          count(0);
        }
        return say("Incorrect PIN");
      }
      if (!locked) {
        if (existing) await SecureStore.deleteItemAsync(pinKey);
        else if (!confirm) {
          setConfirm(pin);
          set("");
          return say("Confirm your new PIN");
        } else if (confirm !== pin) {
          set("");
          setConfirm("");
          return say("PINs did not match. Try again.");
        } else await SecureStore.setItemAsync(pinKey, pin);
      }
      set("");
      done(!existing);
    } catch {
      say("Could not access secure storage.");
    }
  };
  return (
    <View style={{ gap: 13 }}>
      <View
        accessible
        accessibilityLabel={pin.length + " of 4 PIN digits entered"}
        style={{
          ...row,
          justifyContent: "center",
          gap: 18,
          paddingVertical: 8,
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 2,
              borderColor: teal,
              backgroundColor: i < pin.length ? teal : "transparent",
            }}
          />
        ))}
      </View>
      <View style={{ gap: 7 }}>
        {["123", "456", "789", " 0x"].map((keys) => (
          <View key={keys} style={{ ...row, gap: 10 }}>
            {keys.split("").map((k) =>
              k === " " ? (
                <View key={k} style={grow} />
              ) : (
                <B
                  key={k}
                  label={k === "x" ? "Delete PIN digit" : k}
                  on={() =>
                    set((p) =>
                      k === "x" ? p.slice(0, -1) : (p + k).slice(0, 4),
                    )
                  }
                  style={{
                    ...grow,
                    minHeight: 49,
                    borderRadius: 16,
                    backgroundColor: soft,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {k === "x" ? (
                    <I n="delete" c={ink} />
                  ) : (
                    <T b s={21}>
                      {k}
                    </T>
                  )}
                </B>
              ),
            )}
          </View>
        ))}
      </View>
      {!!msg && <T>{msg}</T>}
      <CTA title={locked ? "Unlock" : "Confirm PIN"} n="lock" on={verify} />
      {locked && (
        <CTA
          n="user"
          title="Use biometrics"
          on={async () => {
            try {
              if (
                (
                  await LocalAuth.authenticateAsync({
                    promptMessage: "Unlock Daymark",
                    disableDeviceFallback: true,
                  })
                ).success
              )
                done();
              else say("Enter your PIN.");
            } catch {
              say("Biometrics unavailable");
            }
          }}
        />
      )}
    </View>
  );
}
function Preferences({ db, patch, replay, section }) {
  const [pin, toggle] = useState(false),
    [has, set] = useState(false);
  useEffect(() => {
    SecureStore.getItemAsync(pinKey)
      .then((x) => set(!!x))
      .catch(() => {});
  }, []);
  return (
    <>
      {section === "Appearance" && (
        <>
          <SectionTitle>Theme</SectionTitle>
          <Choices
            items={["System", "Light", "Dark"]}
            value={db.theme || "System"}
            on={(theme) => patch({ theme })}
          />
          <T b>Text style</T>
          <Fold name="Typeface" icon="type" detail={db.font || "DM Sans"}>
            <Choices
              items={[
                "DM Sans",
                "Native",
                "Mono",
                "AtkinsonHyperlegible",
                "Chivo",
                "Inter",
                "Manrope",
                "Outfit",
                "RedditSans",
              ]}
              value={db.font || "DM Sans"}
              on={(font) => patch({ font })}
            />
          </Fold>
          <Choices
            items={["90%", "100%", "115%", "130%"]}
            value={Math.round((db.scale || 1) * 100) + "%"}
            on={(v) => patch({ scale: parseInt(v) / 100 })}
          />
          <AppearanceOptions {...{ db, patch }} />
        </>
      )}
      {section === "Planner" && (
        <>
          <T b>Open on</T>
          <Choices
            items={tabs}
            value={db.open || "Today"}
            on={(open) => patch({ open })}
          />
          {db.open === "Habits" && (
            <Choices
              items={["Week", "Grid", "Measure", "Tick", "Weekly"]}
              value={db.habitView || "Week"}
              on={(habitView) => patch({ habitView })}
            />
          )}
          {db.open === "Plan" && (
            <Choices
              items={["Tasks", "Timeline"]}
              value={db.openTimeline ? "Timeline" : "Tasks"}
              on={(x) => patch({ openTimeline: x === "Timeline" })}
            />
          )}
          <T b>Week starts on</T>
          <Choices
            items={["Mon", "Sun", "Sat"]}
            value={["Sun", "Mon", , , , , "Sat"][db.start ?? 1]}
            on={(x) => patch({ start: { Mon: 1, Sun: 0, Sat: 6 }[x] })}
          />
          <View style={between}>
            <T b style={grow}>
              Roll overdue tasks into today
            </T>
            <Switch
              value={!!db.roll}
              onValueChange={(roll) => patch({ roll })}
            />
          </View>
        </>
      )}
      {section === "App lock" && (
        <>
          <CTA
            n="lock"
            title={has ? "Turn off app lock" : "Set up app lock"}
            on={() => toggle(!pin)}
          />
          {pin && (
            <>
              <T>
                {has
                  ? "Enter your current PIN to turn off the lock."
                  : "Choose a PIN. Keep it safe. There is no online recovery."}
              </T>
              <Pin
                done={(v) => {
                  set(v);
                  patch({});
                  toggle(false);
                }}
              />
            </>
          )}
        </>
      )}
      {section === "About" && (
        <>
          <CTA n="compass" title="Replay welcome tour" on={replay} />
        </>
      )}
    </>
  );
}
function ScheduleFields({ v, update, habit }) {
  const [pick, choose] = useState(null);
  const { prefs } = useTheme();
  return (
    <>
      {habit && (
        <>
          <T b>Habit type</T>
          <Choices
            items={["Check", "Measure", "Time", "Quit"]}
            value={v.type || "Check"}
            on={(type) =>
              update({
                type,
                multiple: false,
                unit: type === "Time" ? "seconds" : "",
                goal: type === "Time" ? 300 : 1,
              })
            }
          />
          {["Measure", "Time"].includes(v.type) && (
            <View style={row}>
              <View style={grow}>
                <T>Daily target</T>
                <Input
                  keyboardType="decimal-pad"
                  value={String(v.goal ?? "")}
                  onChangeText={(goal) => update({ goal })}
                />
              </View>
              <View style={grow}>
                <T>Unit</T>
                {v.type === "Time" ? (
                  <T>Seconds</T>
                ) : (
                  <Input
                    placeholder="pages, km…"
                    maxLength={20}
                    value={v.unit || ""}
                    onChangeText={(unit) => update({ unit })}
                  />
                )}
              </View>
            </View>
          )}
          <HabitOptions {...{ v, update }} />
        </>
      )}
      {!habit && (
        <>
          <Fold
            name="Subtasks"
            icon="check-square"
            detail={
              v.steps != null
                ? v.steps.split("\n").filter(Boolean).length
                : v.subs?.length || 0
            }
          >
            <T b>Subtasks · one per line</T>
            <Input
              multiline
              placeholder="Break it into steps"
              value={v.steps ?? (v.subs || []).map((x) => x.name).join("\n")}
              onChangeText={(steps) => update({ steps })}
            />
          </Fold>
          <Fold
            name="Repeat"
            icon="repeat"
            detail={v.cadence || (v.repeat ? "Custom" : "Never")}
          >
            <Choices
              items={[
                "Never",
                "Daily",
                "Weekly",
                "Monthly",
                "Yearly",
                "Custom",
              ]}
              value={v.cadence || (v.repeat ? "Custom" : "Never")}
              on={(cadence) =>
                update({
                  cadence,
                  repeat: { Never: 0, Weekly: 7, Custom: 2 }[cadence] ?? 1,
                })
              }
            />
            {(!v.cadence || v.cadence === "Custom") && (
              <>
                <T b>Repeat every N days · 0 for once</T>
                <Input
                  keyboardType="number-pad"
                  maxLength={4}
                  value={String(v.repeat ?? 0)}
                  onChangeText={(repeat) =>
                    update({
                      repeat,
                      cadence: Number(repeat) ? "Custom" : "Never",
                    })
                  }
                />
              </>
            )}
            {Number(v.repeat) > 0 && (
              <View style={row}>
                <Chip
                  name={v.until ? "Until " + v.until : "Set end date"}
                  on={() => choose("date")}
                />
                <Chip name="No end" on={() => update({ until: "" })} />
              </View>
            )}
          </Fold>
        </>
      )}
      <Fold
        name={habit ? "Schedule & reminders" : "Duration & reminder"}
        icon="clock"
        detail={
          habit
            ? [
                v.time,
                v.reminders?.length ? v.reminders.length + " alerts" : "",
              ]
                .filter(Boolean)
                .join(" · ") || "Off"
            : (v.duration || 30) +
              " min" +
              (v.time ? " · " + (v.remind || "At time") : "")
        }
      >
        {habit && (
          <>
            <View style={row}>
              <Chip
                name={v.time || "Schedule daily"}
                on={() => choose("time")}
              />
              {!!v.time && (
                <Chip name="Remove time" on={() => update({ time: "" })} />
              )}
            </View>

            <T b>Daily reminders</T>
            {v.reminders?.some((r) => r.alarm) &&
              !prefs.alarmOptions?.enabled && (
                <T s={13}>Enable alarms in Settings for a ringing alert.</T>
              )}
            <Times
              alarms
              items={v.reminders || []}
              on={(reminders) => update({ reminders })}
            />
            {!prefs.alerts && (
              <T s={13}>
                Enable local reminders in Settings to receive alerts.
              </T>
            )}
          </>
        )}
        <Choices
          items={["1m", "15m", "30m", "45m", "1h", "3h"]}
          on={(x) =>
            update({ duration: parseInt(x) * (x.endsWith("h") ? 60 : 1) })
          }
        />
        {!!v.time && (
          <T b>
            {v.time} →{" "}
            {timeOf((minutes(v.time) + Number(v.duration || 30)) % 1440)}
          </T>
        )}
        <T b>Duration in minutes</T>
        <Input
          keyboardType="number-pad"
          maxLength={4}
          value={String(v.duration ?? 30)}
          onChangeText={(duration) => update({ duration })}
        />
        {!!v.time && (
          <>
            <Toggle
              title="Ring as alarm"
              value={v.alarm}
              on={(alarm) => update({ alarm })}
            />
            <T b>Reminder</T>
            <Choices
              items={["Off", "At time", "5m", "15m", "1h", "1d"]}
              value={v.remind || "At time"}
              on={(remind) => update({ remind })}
            />
          </>
        )}
      </Fold>
      {!!pick && (
        <Picker
          mode={pick}
          value={
            new Date(
              (v.until || v.day || date()) + "T" + (v.time || "09:00") + ":00",
            )
          }
          onDismiss={() => choose(null)}
          onValueChange={(_, d) => {
            update(
              pick === "date"
                ? { until: date(d) }
                : { time: timeOf(d.getHours() * 60 + d.getMinutes()) },
            );
            if (Platform.OS === "android") choose(null);
          }}
        />
      )}
    </>
  );
}
function Log({ h, d, save, close }) {
  const [val, set] = useState(String(habitValue(h, d))),
    [note, write] = useState(h.journal?.[d] || ""),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    if (!h.running) return;
    let id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, [h.running]);
  const elapsed =
    h.running && d === date()
      ? Math.max(0, Math.floor((now - h.running) / 1000))
      : 0;
  const submit = (n, skip = false) => {
    if (!Number.isFinite(n) || (n < 0 && h.type !== "Quit"))
      return Alert.alert("Enter a positive number");
    save({
      ...recordHabit(h, d, n, note, skip),
      running: d === date() ? 0 : h.running,
    });
  };
  return (
    <Sheet title={h.name} close={close}>
      <T b>{fmt(d)}</T>
      <Input
        multiline
        maxLength={500}
        placeholder="Journal entry"
        value={note}
        onChangeText={write}
      />
      {h.type !== "Check" && !!h.type && note !== (h.journal?.[d] || "") && (
        <Line
          name="Save note only"
          on={() => save({ ...h, journal: { ...h.journal, [d]: note } })}
        />
      )}
      {h.type === "Quit" ? (
        <>
          <CTA title="Stayed on track" on={() => submit(1)} />
          <Line name="Log a slip" icon="rotate-ccw" on={() => submit(-1)} />
        </>
      ) : h.type === "Time" || h.type === "Measure" ? (
        <>
          <T>
            Daily goal · {h.goal} {h.unit}
          </T>
          <Input
            accessibilityLabel="Amount"
            keyboardType="decimal-pad"
            value={val}
            onChangeText={set}
          />
          {h.type === "Time" && d === date() && (
            <>
              <T b s={35}>
                {clock(Number(val || 0) + elapsed)}
              </T>
              <CTA
                title={h.running ? "Stop and log" : "Start stopwatch"}
                n="clock"
                on={() =>
                  h.running
                    ? submit(Number(val) + elapsed)
                    : save({
                        ...recordHabit(h, d, Number(val) || 0, note),
                        running: Date.now(),
                      })
                }
              />
            </>
          )}
          <Choices
            items={["+1", "+5", "+10", "Reset"]}
            on={(x) =>
              set(String(x === "Reset" ? 0 : (Number(val) || 0) + Number(x)))
            }
          />
          <CTA title="Save entry" on={() => submit(Number(val) + elapsed)} />
        </>
      ) : (
        <>
          <CTA title="Mark complete" on={() => submit(1)} />
          <Line
            name="Save note"
            icon="edit-3"
            on={() => save({ ...h, journal: { ...h.journal, [d]: note } })}
          />
        </>
      )}
      <Fold name="More options" icon="more-horizontal">
        <View>
          <Line
            name="Skip this day"
            icon="skip-forward"
            on={() => submit(0, true)}
          />
          <Line name="Clear entry" icon="rotate-ccw" on={() => submit(0)} />
        </View>
      </Fold>
    </Sheet>
  );
}
function Insights({ h, today, start, open, close, editHabit }) {
  const { teal, muted, soft, card, orange } = useTheme(),
    s = stats(h, today, start);
  const [month, set] = useState(today.slice(0, 7) + "-01"),
    dates = Array.from({ length: 31 }, (_, i) => shift(month, i)).filter(
      (d) => d.slice(0, 7) === month.slice(0, 7),
    );
  const begin = startWeek(month, start),
    end = dates.at(-1),
    all = Array.from({ length: 42 }, (_, i) => shift(begin, i)).filter(
      (d) => d <= end,
    );
  const totals = Array.from({ length: 6 }, (_, i) => {
    let m = new Date(month + "T12:00");
    m.setMonth(m.getMonth() + i - 5);
    const k = date(m).slice(0, 7);
    return {
      label: fmt(date(m), { month: "short" }),
      n: Array.from({ length: 31 }, (_, j) => k + "-" + pad(j + 1)).reduce(
        (n, d) => n + Math.max(0, habitValue(h, d)),
        0,
      ),
    };
  });
  const max = Math.max(1, ...totals.map((x) => x.n));
  return (
    <Sheet title="Habit insights" close={close}>
      <Chip name="Edit habit and schedule" on={editHabit} />
      <T literal b s={21}>
        {h.name}
      </T>
      {!!h.description && <T>{h.description}</T>}
      <View style={{ ...card, backgroundColor: "#103E41", gap: 12 }}>
        <View style={between}>
          <T b s={38} c="#FFFFFF">
            {s.rate}%
          </T>
          <T c="#CCF0DF">{s.wins} days complete</T>
        </View>
        <View style={row}>
          {[
            ["Current", s.chain],
            ["Longest", s.longest],
            ["Best day", s.best],
          ].map(([label, v]) => (
            <View key={label} style={{ flex: 1, gap: 3 }}>
              <T s={12} c="#C7DED9">
                {label}
              </T>
              <T b s={18} c="#FFE4B7">
                {v}
              </T>
            </View>
          ))}
        </View>
        <T s={12} c="#C7DED9">
          Streaks in {(h.weekly || 7) < 7 ? "weeks" : "days"}
        </T>
      </View>
      <View style={card}>
        <T b>
          This week · {s.week} / {h.weekly || 7} days
        </T>
        <Bar n={Math.min(s.week, h.weekly || 7)} total={h.weekly || 7} />
        {h.unit && (
          <T>
            {s.total} {h.unit} logged
          </T>
        )}
      </View>
      <View style={between}>
        <Icon
          n="chevron-left"
          label="Previous month"
          on={() => set(shift(month, -1).slice(0, 7) + "-01")}
        />
        <T b>{fmt(month, { month: "long", year: "numeric" })}</T>
        <Icon
          n="chevron-right"
          label="Next month"
          on={() => {
            if (end < today) set(shift(end, 1));
          }}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {all.slice(0, 7).map((d) => (
          <T
            key={"w" + d}
            s={12}
            style={{ width: "14.28%", textAlign: "center" }}
          >
            {fmt(d, { weekday: "short" })}
          </T>
        ))}
        {all.map((d) => (
          <View key={d} style={{ width: "14.28%", padding: 2 }}>
            {d >= month && (
              <B
                on={() => d <= today && open(d)}
                style={{
                  ...center,
                  aspectRatio: 1,
                  borderRadius: 10,
                  backgroundColor: h.log.includes(d)
                    ? teal
                    : h.values?.[d] === -1
                      ? orange
                      : soft,
                  opacity: d > today ? 0.38 : 1,
                }}
              >
                <T s={13} c={h.log.includes(d) ? contrastInk(teal) : undefined}>
                  {h.skips?.includes(d) ? "–" : Number(d.slice(-2))}
                </T>
              </B>
            )}
          </View>
        ))}
      </View>
      <HabitHistory {...{ h, today, dates, open }} />
      <T b>Monthly totals · {h.unit || "days"}</T>
      <View style={{ ...row, alignItems: "flex-end", gap: 3 }}>
        {totals.map((x) => (
          <View key={x.label} style={{ ...grow, ...center, gap: 4 }}>
            <T s={11}>{+x.n.toFixed(1)}</T>
            <View
              style={{
                width: "70%",
                borderRadius: 5,
                backgroundColor: teal,
                height: 3 + (x.n / max) * 72,
              }}
            />
            <T s={12}>{x.label}</T>
          </View>
        ))}
      </View>
      <T b>Journal</T>
      {Object.entries(h.journal || {})
        .filter(([, v]) => v)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([d, v]) => (
          <B key={d} on={() => open(d)}>
            <T c={muted}>{d}</T>
            <T>{v}</T>
          </B>
        ))}
    </Sheet>
  );
}
function contrastInk(c) {
  return ["#00574D", "#23578B", "#71398D", "#176239"].includes(c)
    ? "#fff"
    : "#091522";
}
function Block({ b, zoom, on, reschedule, toggle }) {
  const { soft, teal, muted, card } = useTheme(),
    [dy, set] = useState(0);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !!b.item && Math.abs(g.dy) > 6,
    onPanResponderMove: (_, g) => set(g.dy),
    onPanResponderTerminate: () => set(0),
    onPanResponderRelease: (_, g) => {
      set(0);
      reschedule(Math.max(0, Math.min(1439, b.at + Math.round(g.dy / zoom))));
    },
  });
  return (
    <View
      {...pan.panHandlers}
      style={{ zIndex: dy ? 3 : 0, transform: [{ translateY: dy }] }}
    >
      <B
        on={on}
        style={{
          ...row,
          padding: 12,
          borderRadius: 14,
          minHeight: Math.max(49, Math.min(200, b.duration * zoom)),
          backgroundColor: b.gap ? "transparent" : soft,
          borderWidth: b.gap ? 1 : 0,
          borderColor: card.borderColor,
        }}
      >
        <T b c={teal}>
          {timeOf(Math.max(0, Math.min(1439, b.at + Math.round(dy / zoom))))}
        </T>
        <T style={grow} c={b.gap ? muted : undefined}>
          {b.name || "Free time"}
        </T>
        <T c={muted} s={12}>
          {b.duration}m
        </T>
        {b.gap && <I n="plus" s={15} />}
        {b.item && b.item.slot !== "Note" && (
          <Check
            yes={b.name.startsWith("✓")}
            label={"Check " + b.item.name}
            on={toggle}
          />
        )}
      </B>
    </View>
  );
}
function Timeline({ db, patch, day, setDay, edit, show, updateTask }) {
  const [tools, setTools] = useState(false);
  const { paper, muted, teal } = useTheme(),
    [zoom, z] = useState(1),
    [events, put] = useState([]),
    ref = useRef(),
    touchDist = useRef(0);
  const importEvents = async () => {
    try {
      if (!(await Calendar.requestCalendarPermissions()).granted)
        return Alert.alert("Allow calendar access to display events");
      let c = await Calendar.getCalendars(Calendar.EntityTypes.EVENT),
        data = await Calendar.listEvents(
          c,
          new Date(day + "T00:00"),
          new Date(shift(day, 1) + "T00:00"),
        );
      put(
        data.map((e) => {
          let d = new Date(e.startDate);
          return {
            day,
            name: (e.allDay ? "All day · " : "") + e.title,
            at:
              e.allDay || date(d) < day
                ? 0
                : d.getHours() * 60 + d.getMinutes(),
            duration: e.allDay
              ? 0
              : Math.max(
                  1,
                  Math.round(
                    (new Date(e.endDate) -
                      Math.max(d, new Date(day + "T00:00"))) /
                      60000,
                  ),
                ),
          };
        }),
      );
    } catch {
      Alert.alert("Unable to read calendars");
    }
  };
  const wake = minutes(db.wake || "07:00"),
    bed = minutes(db.bed || "22:00");
  const blocks = [
    ...events.filter((e) => e.day === day),
    ...db.tasks
      .filter((t) => t.day === day && t.time)
      .map((item) => ({ item, k: "task" })),
    ...db.habits
      .filter((h) => !h.archived && h.time)
      .map((item) => ({ item, k: "habit" })),
  ].map((b) =>
    b.item
      ? {
          ...b,
          at: minutes(b.item.time),
          name:
            (b.item.done || b.item.log?.includes(day) ? "✓ " : "") +
            b.item.name,
          duration: Number(b.item.duration) || 30,
        }
      : b,
  );
  const list = [
    ...blocks,
    ...gaps(blocks, wake, bed),
    { at: wake, name: "Wake up", anchor: "wake", duration: 0 },
    { at: bed, name: "Wind down", anchor: "bed", duration: 0 },
  ].sort((a, b) => a.at - b.at || a.duration - b.duration);
  const pinch = (e) => {
    const [a, b] = e.nativeEvent.touches;
    return b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
  };
  return (
    <View style={{ gap: 10 }}>
      <View style={between}>
        <Icon
          n="chevron-left"
          label="Previous day"
          on={() => setDay(shift(day, -1))}
        />
        <B on={() => setDay(date())}>
          <T b>{fmt(day)}</T>
        </B>
        <Icon
          n="chevron-right"
          label="Next day"
          on={() => setDay(shift(day, 1))}
        />
      </View>
      <View style={{ ...row, flexWrap: "wrap" }}>
        <View style={{ ...row, width: "100%", gap: 3 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const d = shift(startWeek(day, db.start), i);
            return (
              <B
                key={d}
                selected={day === d}
                label={fmt(d)}
                style={{
                  ...grow,
                  ...center,
                  paddingVertical: 7,
                  borderRadius: 12,
                  backgroundColor: day === d ? teal : "transparent",
                }}
                on={() => setDay(d)}
              >
                <T c={day === d ? contrastInk(teal) : muted} s={12}>
                  {fmt(d, { weekday: "short" })[0]}
                </T>
                <T b c={day === d ? contrastInk(teal) : muted} s={14}>
                  {Number(d.slice(-2))}
                </T>
              </B>
            );
          })}
        </View>
        <Chip
          name="Plan a slot"
          on={() =>
            show({
              kind: "gap",
              day,
              b: {
                at:
                  day === date()
                    ? new Date().getHours() * 60 + new Date().getMinutes()
                    : wake,
                duration: 60,
              },
            })
          }
        />
        <View style={grow} />
        <B
          label="Timeline options"
          style={{ ...row, gap: 5, paddingVertical: 12 }}
          on={() => setTools(true)}
        >
          <I n="more-horizontal" c={teal} />
        </B>
      </View>
      {tools && (
        <Sheet title="Timeline options" close={() => setTools(false)}>
          <View>
            <Line
              name="Copy day"
              on={() => {
                setTools(false);
                return ask(
                  "Copy timed entries to tomorrow?",
                  () =>
                    patch({
                      tasks: [
                        ...db.tasks,
                        ...db.tasks
                          .filter((t) => t.day === day && t.time)
                          .map((t) => ({
                            ...t,
                            day: shift(day, 1),
                            id: uid(),
                            done: false,
                            series: undefined,
                            repeat: 0,
                            cadence: "Never",
                            subs: t.subs?.map((s) => ({ ...s, done: false })),
                          })),
                      ],
                    }),
                  "Copy",
                );
              }}
            />
            <Line
              name="Calendar"
              on={() => {
                setTools(false);
                importEvents();
              }}
            />
            <Line
              name="Day hours"
              on={() => {
                setTools(false);
                show({ kind: "hours" });
              }}
            />
            <Line
              name="Share"
              on={async () => {
                setTools(false);
                try {
                  await Sharing.shareAsync(
                    await captureRef(ref, { format: "png", result: "tmpfile" }),
                    { mimeType: "image/png" },
                  );
                } catch {
                  await Share.share({
                    message: [
                      fmt(day),
                      ...list.map(
                        (b) => timeOf(b.at) + " " + (b.name || "Free"),
                      ),
                    ].join("\n"),
                  });
                }
              }}
            />
          </View>

          <T c={muted} s={13}>
            Drag a block to change its time. Pinch to zoom. Tap a gap to
            schedule a task.
          </T>
        </Sheet>
      )}

      <View
        ref={ref}
        collapsable={false}
        style={{ backgroundColor: paper, padding: 8, gap: 6 }}
        onTouchStart={(e) => (touchDist.current = pinch(e))}
        onTouchMove={(e) => {
          let d = pinch(e);
          if (d && touchDist.current)
            z((x) => Math.min(3, Math.max(0.4, (x * d) / touchDist.current)));
          touchDist.current = d;
        }}
      >
        <T b s={18}>
          Daymark · {day}
        </T>
        {list.map((b, i) =>
          b.anchor ? (
            <View style={row} key={b.anchor}>
              <Check
                label={b.name}
                yes={!!db.anchors?.[day + b.anchor]}
                on={() =>
                  patch({
                    anchors: {
                      ...db.anchors,
                      [day + b.anchor]: !db.anchors?.[day + b.anchor],
                    },
                  })
                }
              />
              <T b>
                {timeOf(b.at)} · {b.name}
              </T>
            </View>
          ) : (
            <Block
              key={i}
              b={b}
              toggle={() =>
                b.k === "task"
                  ? updateTask(b.item, { done: !b.item.done })
                  : day <= date() &&
                    show({ kind: "log", id: b.item.id, d: day })
              }
              zoom={zoom}
              on={() =>
                b.gap
                  ? show({ kind: "gap", b, day })
                  : b.item && edit(b.k, b.item)
              }
              reschedule={(at) => {
                if (!b.item) return;
                const k = b.k + "s";
                patch({
                  [k]: db[k].map((t) =>
                    t.id === b.item.id ? { ...t, time: timeOf(at) } : t,
                  ),
                });
              }}
            />
          ),
        )}
      </View>
    </View>
  );
}
function Hours({ db, patch, close }) {
  const [wake, set] = useState(db.wake || "07:00"),
    [bed, setBed] = useState(db.bed || "22:00");
  return (
    <Sheet title="Day hours" close={close}>
      <T>Wake up · HH:MM</T>
      <Input value={wake} onChangeText={set} />
      <T>Wind down · HH:MM</T>
      <Input value={bed} onChangeText={setBed} />
      <CTA
        title="Save hours"
        on={() => {
          if (
            ![wake, bed].every((x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)) ||
            minutes(wake) >= minutes(bed)
          )
            return Alert.alert("Use two ordered times in 24-hour format");
          patch({ wake, bed });
          close();
        }}
      />
    </Sheet>
  );
}
const widget =
  Platform.OS === "android" ? requireOptionalNativeModule("DayWidgets") : null;
function Reorder({ items, save }) {
  const [drag, select] = useState(null);
  return items.map((x, i) => (
    <View key={x.id} style={{ ...row, minHeight: 56 }}>
      <T literal numberOfLines={1} style={grow}>
        {x.name}
      </T>
      <Icon
        n="arrow-up"
        label={"Move up " + x.name}
        on={() => save(move(items, x.id, -1))}
      />
      <Icon
        n="arrow-down"
        label={"Move down " + x.name}
        on={() => save(move(items, x.id, 1))}
      />
      <View
        {...PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onPanResponderMove: (_, g) => select({ id: x.id, dy: g.dy }),
          onPanResponderRelease: (_, g) => {
            save(move(items, x.id, Math.round(g.dy / 72)));
            select(null);
          },
          onPanResponderTerminate: () => select(null),
        }).panHandlers}
        style={{
          padding: 12,
          transform: [{ translateY: drag?.id === x.id ? drag.dy : 0 }],
        }}
      >
        <I n="menu" />
      </View>
    </View>
  ));
}
function Grid({ db, show, today, compact }) {
  const { soft, colors, muted } = useTheme();
  return (
    <View style={{ gap: 13 }}>
      {db.habits.map((h) => (
        <B
          key={h.id}
          on={() => show({ kind: "insights", id: h.id })}
          style={{ gap: 7 }}
        >
          {!compact && (
            <T literal b>
              {h.name}
            </T>
          )}
          <View style={{ flexDirection: "row", gap: 3 }}>
            {Array.from({ length: 14 }, (_, i) => (
              <View key={i} style={{ flex: 1, gap: 3 }}>
                {Array.from({ length: 7 }, (_, j) => {
                  let d = shift(startWeek(today, db.start), 7 * (i - 13) + j);
                  return (
                    <View
                      key={j}
                      style={{
                        aspectRatio: 1,
                        borderRadius: 4,
                        backgroundColor: h.log.includes(d)
                          ? colors[(h.color ?? h.i) % 6]
                          : h.skips?.includes(d)
                            ? muted
                            : soft,
                        opacity: d > today ? 0 : 1,
                      }}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </B>
      ))}
    </View>
  );
}
function YearInsights({ db, today, close, open }) {
  const [id, select] = useState(""),
    [selected, choose] = useState(today);
  const { card, teal, soft, muted, orange, ink, white, dark } = useTheme();
  const ref = useRef(null);
  const h = db.habits.find((x) => x.id === id);
  const data = React.useMemo(
    () => report(h ? [h] : db.habits, today, db.start),
    [db.habits, h, today, db.start],
  );
  const { columns, active, year, now, previous, through, peak, records } = data;
  const cells = columns.flatMap((c) => c.cells).filter(Boolean);
  const details = cells.find((x) => x.d === selected) || cells.at(-1);
  const shades = dark
    ? ["#243944", "#155749", "#23886C", "#48BC91", "#91F6C7"]
    : ["#E9EEEA", "#C6E9D8", "#83C9AD", "#329878", "#005B4D"];
  const rate = (v) => (v.rate == null ? "—" : v.rate + "%");
  return (
    <Sheet title="Insights" close={close}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 7 }}
      >
        <Chip name="All habits" active={!h} on={() => select("")} />
        {db.habits.map((x) => (
          <Chip
            key={x.id}
            name={x.name}
            active={x === h}
            on={() => select(x.id)}
          />
        ))}
      </ScrollView>
      <InsightPanel cells={cells} choose={choose} selected={selected} />
      <View style={{ ...card, gap: 9 }}>
        <View style={between}>
          <T b s={20}>
            Last 365 days
          </T>
          <T c={teal} b>
            {rate(year)}
          </T>
        </View>
        <T c={muted} s={13}>
          {active} active {active === 1 ? "day" : "days"} · {year.done}{" "}
          {year.done === 1 ? "completion" : "completions"}
        </T>
        <View style={{ ...row, gap: 3 }}>
          <View style={{ paddingTop: 22, gap: 3 }}>
            {columns[0].cells.map((_, i) => (
              <T key={i} style={{ height: 16, width: 27 }} s={11} c={muted}>
                {i % 2 ? "" : fmt(shift(columns[0].w, i), { weekday: "short" })}
              </T>
            ))}
          </View>
          <ScrollView
            ref={ref}
            horizontal
            style={grow}
            onContentSizeChange={() =>
              ref.current?.scrollToEnd({ animated: false })
            }
            showsHorizontalScrollIndicator={false}
          >
            {columns.map((col) => (
              <View key={col.w} style={{ width: 19, gap: 3 }}>
                <T s={11} c={muted} style={{ height: 19, width: 42 }}>
                  {col.label}
                </T>
                {col.cells.map((x, i) =>
                  x ? (
                    <Pressable
                      key={x.d}
                      accessibilityLabel={
                        x.d + " " + x.done + " of " + x.n + " complete"
                      }
                      accessibilityRole="button"
                      onPress={() => choose(x.d)}
                      style={{
                        height: 16,
                        width: 16,
                        borderRadius: 4,
                        backgroundColor: shades[x.level],
                        borderWidth: details.d === x.d ? 2 : 0,
                        borderColor: orange,
                      }}
                    />
                  ) : (
                    <View key={i} style={{ height: 16 }} />
                  ),
                )}
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={between}>
          <T s={12} c={muted}>
            Less
          </T>
          {shades.map((c) => (
            <View
              key={c}
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                backgroundColor: c,
              }}
            />
          ))}
          <T s={12} c={muted}>
            More
          </T>
        </View>
        <T b>
          {fmt(details.d, { month: "long", day: "numeric", year: "numeric" })}
        </T>
        <T c={muted}>
          {details.n
            ? details.done + " of " + details.n + " goals met"
            : "No scheduled activity"}
        </T>
        {(h ? [h] : db.habits).map((item) => (
          <B
            key={item.id}
            on={() => open(item, details.d)}
            style={{ ...between, paddingVertical: 5 }}
          >
            <T literal style={grow}>
              {item.name}
            </T>
            <T c={teal} s={13}>
              {item.skips?.includes(details.d)
                ? "Skipped"
                : item.values?.[details.d] === -1
                  ? "Slip"
                  : item.unit
                    ? habitValue(item, details.d) + " " + item.unit
                    : item.log.includes(details.d)
                      ? "Complete"
                      : "Log"}
            </T>
            <I n="chevron-right" s={14} />
          </B>
        ))}
      </View>
      <View style={card}>
        <T b s={19}>
          Month comparison
        </T>
        <T s={13} c={muted}>
          Days 1–{through} of each month · skips excluded
        </T>
        {[
          ["This month", now],
          ["Last month", previous],
        ].map(([name, v]) => (
          <View key={name} style={{ gap: 6 }}>
            <View style={between}>
              <T>{name}</T>
              <T b>
                {v.done} / {v.n} · {rate(v)}
              </T>
            </View>
            <Bar n={v.done} total={v.n} />
          </View>
        ))}
        {now.n > 0 && previous.n > 0 && (
          <T c={teal} b>
            {now.rate > previous.rate ? "+" : ""}
            {now.rate - previous.rate} percentage points
          </T>
        )}
      </View>
      <View style={card}>
        <View style={row}>
          <Art i={10} size={38} />
          <T b s={19}>
            Personal records
          </T>
        </View>
        {peak.done > 0 ? (
          <T>
            Best day this year · {peak.d} · {peak.done} completed
          </T>
        ) : (
          <T c={muted}>Complete a habit to set your first record.</T>
        )}
        {records.map((r) => {
          let weekly = (r.h.weekly || 7) < 7,
            next = medals(weekly).find((n) => n > r.longest);
          return (
            <View key={r.h.id} style={{ gap: 5 }}>
              <T b>{r.h.name}</T>
              <T s={14}>
                Current {r.chain} · Best {r.longest} {weekly ? "weeks" : "days"}
              </T>
              {next && (
                <>
                  <Bar n={r.chain} total={next} />
                  <T c={muted} s={12}>
                    Next milestone · {next} {weekly ? "weeks" : "days"}
                  </T>
                </>
              )}
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}
function Celebration({ prize, close }) {
  const { soft, ink, teal } = useTheme();
  useEffect(() => {
    Haptics.notificationAsync?.(
      Haptics.NotificationFeedbackType?.Success,
    )?.catch(() => {});
    const timer = setTimeout(close, 5500);
    return () => clearTimeout(timer);
  }, [prize]);
  return (
    <B
      label="Dismiss milestone"
      on={close}
      style={{
        ...row,
        backgroundColor: soft,
        padding: 16,
        marginHorizontal: 14,
        borderRadius: 20,
      }}
    >
      <Art i={10} size={52} />
      <View style={grow}>
        <T b c={teal} s={18}>
          {prize.hit}-{prize.unit} streak!
        </T>
        <T numberOfLines={2}>{prize.name} · New personal milestone</T>
      </View>
      <I n="x" c={ink} />
    </B>
  );
}

const priority = (t) => t.priority || (t.star ? "High" : "None");
const rank = (t) => ["None", "Low", "Medium", "High"].indexOf(priority(t));
const numeric = (h) => h.type === "Measure" || h.type === "Time";
const weekValues = (h, d, start) =>
  Array.from({ length: 7 }, (_, i) =>
    Math.max(0, habitValue(h, shift(startWeek(d, start), i))),
  );
const sum = (values) => +values.reduce((a, v) => a + v, 0).toFixed(3);
const weekSummary = (h, d, start) =>
  numeric(h)
    ? sum(weekValues(h, d, start)) + " " + (h.unit || "units")
    : stats(h, d, start).week + "/" + (h.weekly || 7) + " days";
function Toggle({ title, value, on }) {
  return (
    <View style={between}>
      <T b style={grow}>
        {title}
      </T>
      <Switch value={!!value} onValueChange={on} />
    </View>
  );
}
function Times({ items, on, alarms = false }) {
  const [index, pick] = useState(-1);
  return (
    <>
      {items.map((r, i) => (
        <View key={i} style={row}>
          <Chip name={r.time} on={() => pick(i)} />
          {alarms && (
            <Chip
              name={r.alarm ? "Alarm" : "Notification"}
              active={!!r.alarm}
              on={() =>
                on(
                  items.map((x, j) =>
                    i === j ? { ...x, alarm: !x.alarm } : x,
                  ),
                )
              }
            />
          )}
          <Icon
            label="Remove reminder"
            n="trash"
            on={() => on(items.filter((_, j) => i !== j))}
          />
        </View>
      ))}
      <Chip name="+ Add reminder" on={() => pick(items.length)} />
      {index >= 0 && (
        <Picker
          mode="time"
          value={new Date(date() + "T" + (items[index]?.time || "09:00"))}
          onDismiss={() => pick(-1)}
          onValueChange={(_, d) => {
            if (!d) return;
            const time = timeOf(d.getHours() * 60 + d.getMinutes());
            let next = [...items];
            next[index] = { ...items[index], time };
            on(
              next.filter(
                (x, i) => next.findIndex((y) => y.time === x.time) === i,
              ),
            );
            if (Platform.OS === "android") pick(-1);
          }}
        />
      )}
      {index >= 0 && Platform.OS === "ios" && (
        <Chip name="Done" on={() => pick(-1)} />
      )}
    </>
  );
}
function HabitOptions({ v, update }) {
  const { prefs } = useTheme();
  return (
    <>
      <Fold
        name="Frequency"
        icon="repeat"
        detail={
          v.multiple
            ? v.goal + " per day"
            : (v.weekly || 7) === 7
              ? "Daily"
              : v.weekly + " days / week"
        }
      >
        {(!v.type || v.type === "Check" || v.multiple) && (
          <>
            <Choices
              items={["Once a day", "Multiple per day", "Weekly goal"]}
              value={
                v.multiple
                  ? "Multiple per day"
                  : (v.weekly || 7) < 7
                    ? "Weekly goal"
                    : "Once a day"
              }
              on={(x) =>
                update({
                  multiple: x === "Multiple per day",
                  type: x === "Multiple per day" ? "Measure" : "Check",
                  goal: x === "Multiple per day" ? 2 : 1,
                  unit: x === "Multiple per day" ? "times" : "",
                  weekly: x === "Weekly goal" ? 3 : 7,
                })
              }
            />
          </>
        )}
        <T b>Days per week</T>
        <Choices
          items={[1, 2, 3, 4, 5, 6, 7]}
          value={v.weekly || 7}
          on={(weekly) => update({ weekly })}
        />
      </Fold>
      <Fold name="Category & purpose" icon="tag" detail={v.category || "None"}>
        <Choices
          items={Array.from(
            new Set([
              "Art",
              "Finances",
              "Fitness",
              "Health",
              "Nutrition",
              "Social",
              "Study",
              "Work",
              "Morning",
              "Day",
              "Evening",
              "Other",
              ...prefs.habits.map((x) => x.category).filter(Boolean),
            ]),
          )}
          value={v.category}
          on={(category) => update({ category })}
        />
        <Input
          value={v.category || ""}
          placeholder="Custom category"
          maxLength={32}
          onChangeText={(category) => update({ category })}
        />
        <Input
          placeholder="Why this habit matters"
          multiline
          value={v.description || ""}
          onChangeText={(description) => update({ description })}
        />
      </Fold>
    </>
  );
}
function Archive({ db, patch }) {
  return db.habits
    .filter((h) => h.archived)
    .map((h) => (
      <View key={h.id} style={row}>
        <T literal style={grow}>
          {h.name}
        </T>
        <Chip
          name="Restore"
          on={() =>
            patch({
              habits: db.habits.map((x) =>
                x.id === h.id ? { ...x, archived: false } : x,
              ),
            })
          }
        />
        <Icon
          label="Delete permanently"
          n="trash"
          on={() =>
            ask("Delete this habit and its history?", () =>
              patch({ habits: db.habits.filter((x) => x.id !== h.id) }),
            )
          }
        />
      </View>
    ));
}
function HabitPanels({
  visible,
  mode,
  db,
  show,
  saveLog,
  logDay,
  today,
  edit,
}) {
  const { card, colors, soft, ink, muted } = useTheme(),
    measured = mode === "Measure";
  const list = visible.filter((h) => numeric(h) === measured);
  if (!list.length) return <T>No matching habits yet.</T>;
  return list.map((h) => {
    const c = colors[(h.color ?? h.i) % 6],
      first = startWeek(today, db.start);
    const change = (value) =>
      h.running
        ? logDay(h, today)
        : saveLog(recordHabit(h, today, value, h.journal?.[today] || ""));
    return (
      <View key={h.id} style={card}>
        <View style={row}>
          <B style={grow} on={() => show({ kind: "insights", id: h.id })}>
            <T b s={17}>
              {h.emoji || ""} {h.name}
            </T>
            <T s={12} c={muted}>
              Streak {stats(h, today, db.start).chain} ·{" "}
              {weekSummary(h, today, db.start)}
            </T>
          </B>
          {measured ? (
            <>
              <Chip
                name={h.type === "Time" ? "+1m" : "+1"}
                on={() =>
                  change(habitValue(h, today) + (h.type === "Time" ? 60 : 1))
                }
              />
            </>
          ) : (
            <Check
              yes={h.log.includes(today)}
              label={"Log " + h.name}
              on={() => change(h.log.includes(today) ? 0 : 1)}
            />
          )}
          <Icon
            label="Habit actions"
            n="more-horizontal"
            on={() => show({ kind: "habitActions", id: h.id })}
          />
        </View>
        {measured ? (
          <ScrollView horizontal contentContainerStyle={{ gap: 4 }}>
            <View style={{ gap: 4 }}>
              {[
                "",
                ...Array.from({ length: 7 }, (_, i) =>
                  fmt(shift(first, i), { weekday: "short" }),
                ),
                "Total",
              ].map((x) => (
                <T
                  key={x}
                  s={11}
                  style={{ height: 26, textAlignVertical: "center" }}
                >
                  {x}
                </T>
              ))}
            </View>
            {Array.from({ length: 7 }, (_, i) => {
              const w = shift(first, 7 * (i - 6)),
                values = weekValues(h, w, db.start);
              return (
                <View key={w} style={{ gap: 4, minWidth: 35 }}>
                  <T s={10} style={{ height: 26 }}>
                    {w.slice(5)}
                  </T>
                  {values.map((value, j) => {
                    const d = shift(w, j);
                    return (
                      <B
                        key={d}
                        label={d}
                        on={() => d <= today && logDay(h, d)}
                        style={{
                          ...center,
                          backgroundColor: h.log.includes(d) ? c : soft,
                          borderRadius: 6,
                          height: 26,
                        }}
                      >
                        <T s={11} c={h.log.includes(d) ? contrastInk(c) : ink}>
                          {d <= today ? value : ""}
                        </T>
                      </B>
                    );
                  })}
                  <T s={12} b style={{ height: 26, textAlign: "center" }}>
                    {sum(values)}
                  </T>
                </View>
              );
            })}
          </ScrollView>
        ) : (
          <Grid db={{ ...db, habits: [h] }} show={show} today={today} compact />
        )}
      </View>
    );
  });
}
function HabitHistory({ h, today, dates, open }) {
  const { muted, teal } = useTheme();
  const start = h.created || [...h.log, today].sort()[0];
  const hits = new Set(h.log);
  return (
    <>
      <View style={between}>
        <T b>Timeline</T>
        <Chip name="Add note" on={() => open(today)} />
      </View>
      {dates
        .filter((d) => d <= today && d >= start)
        .reverse()
        .map((d) => {
          let n = 0;
          for (let x = d; hits.has(x); x = shift(x, -1)) n++;
          let status = hits.has(d)
            ? "Completed"
            : h.skips?.includes(d)
              ? "Skipped"
              : h.values?.[d] === -1
                ? "Slip"
                : "Missed";
          return (
            <B key={d} on={() => open(d)}>
              <T s={13} c={hits.has(d) ? teal : muted}>
                {d} · {status}
                {numeric(h)
                  ? " · " + habitValue(h, d) + " " + (h.unit || "")
                  : ""}
                {start === d ? " · Habit started" : ""}
                {medals(false).includes(n) ? " · " + n + " day streak" : ""}
              </T>
              {!!h.journal?.[d] && <T s={12}>Note · {h.journal[d]}</T>}
            </B>
          );
        })}
    </>
  );
}
function Grouped({ db, tasks, taskRow, updateTask, group = "Order" }) {
  const [expanded, set] = useState(false),
    { teal, muted } = useTheme();
  const done = tasks.filter((t) => t.done),
    pending = tasks.filter((t) => !t.done);
  const groups = new Map();
  for (const t of pending) {
    const k =
      group === "Priority"
        ? priority(t) + " priority"
        : group === "Lists"
          ? db.projects.find((p) => p.id === t.p)?.name || "My tasks"
          : "";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  return (
    <>
      {[...groups].map(([name, items]) => (
        <View key={name}>
          {!!name && (
            <T b s={13} c={muted}>
              {name}
            </T>
          )}
          {items.map((t) => (
            <View key={t.id}>
              {taskRow(t)}
              {t.subs?.map((s, i) => (
                <View
                  key={i}
                  style={{ ...row, paddingLeft: 34, paddingVertical: 5 }}
                >
                  <Check
                    label={s.name}
                    yes={!!s.done}
                    on={() => {
                      let subs = t.subs.map((x, j) =>
                        i === j ? { ...x, done: !x.done } : x,
                      );
                      updateTask(t, { subs, done: subs.every((x) => x.done) });
                    }}
                  />
                  <T literal style={grow} s={13}>
                    {s.name}
                  </T>
                </View>
              ))}
            </View>
          ))}
        </View>
      ))}
      {!!done.length && (
        <>
          {!pending.length && (
            <T b c={teal}>
              All done · {done.length} completed
            </T>
          )}
          <Line
            expanded={expanded}
            name={
              (expanded ? "Hide completed" : "Completed") + " · " + done.length
            }
            on={() => set(!expanded)}
          />
          {expanded && done.map(taskRow)}
        </>
      )}
    </>
  );
}
function Agenda({ db, edit, tasks, today, patch, ...props }) {
  const [quick, openQuick] = useState("");
  const [group, choose] = useState("Priority"),
    [offset, move] = useState(0),
    { muted, card, orange } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <Choices items={["Priority", "Lists"]} value={group} on={choose} />
      <View style={between}>
        <Icon label="Earlier" n="chevron-left" on={() => move(offset - 7)} />
        <B on={() => move(0)}>
          <T b>{offset ? "Back to today" : "Today"}</T>
        </B>
        <Icon label="Later" n="chevron-right" on={() => move(offset + 7)} />
      </View>
      {Array.from({ length: 7 }, (_, i) => {
        const day = shift(today, offset + 3 - i),
          rows = tasks
            .filter((t) => t.day === day)
            .sort((a, b) => rank(b) - rank(a)),
          n = rows.filter((t) => t.done).length;
        return (
          <View key={day} style={card}>
            <View style={between}>
              <T b c={day < today && n < rows.length ? orange : muted}>
                {day === today
                  ? "Today"
                  : fmt(day, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                · {n}/{rows.length}
              </T>
              <Icon
                n="plus"
                label={"Add on " + day}
                on={() => openQuick(quick === day ? "" : day)}
              />
            </View>
            <Grouped {...props} db={db} tasks={rows} group={group} />
            {quick === day && (
              <Reveal style={{ gap: 8 }}>
                <QuickTask
                  immediate
                  dismiss={() => openQuick("")}
                  day={day}
                  save={(name) =>
                    patch({
                      tasks: [
                        ...db.tasks,
                        {
                          id: uid(),
                          name,
                          day,
                          notes: "",
                          time: "",
                          p: "",
                          done: false,
                          remind: db.defaultAlert || "At time",
                        },
                      ],
                    })
                  }
                />
                <Line
                  icon="sliders"
                  name="More details"

                  on={() =>
                    edit("task", {
                      name: "",
                      day,
                      time: "",
                      notes: "",
                      p: "",
                      remind: db.defaultAlert || "At time",
                    })
                  }
                />
              </Reveal>
            )}
          </View>
        );
      })}
    </View>
  );
}
function Perfect({ db, today, edit, close }) {
  const ref = useRef(),
    { card, teal } = useTheme();
  const items = db.tasks
    .filter((t) => t.day === today && t.slot !== "Note")
    .sort(order);
  return (
    <Sheet title="A perfect day" close={close}>
      <View ref={ref} collapsable={false} style={card}>
        <T b s={22} c={teal}>
          Daymark · {fmt(today)}
        </T>
        {items.map((t) => (
          <T key={t.id}>
            ✓ {t.time} {t.name}
          </T>
        ))}
      </View>
      <CTA
        title="Share"
        n="share"
        on={async () => {
          try {
            await Sharing.shareAsync(await captureRef(ref, { format: "png" }), {
              mimeType: "image/png",
            });
          } catch {
            await Share.share({ message: items.map((t) => t.name).join("\n") });
          }
        }}
      />
      <Chip name="Edit first" on={edit} />
    </Sheet>
  );
}
function MotionConfetti() {
  return React.useContext(Reduced) ? null : <Confetti />;
}
function Confetti() {
  const progress = useRef(new Animated.Value(0)).current,
    { colors } = useTheme();
  const [done, set] = useState(false);
  useEffect(() => {
    let a = Animated.timing(progress, {
      toValue: 1,
      duration: 1300,
      useNativeDriver: true,
    });
    a.start(() => set(true));
    return () => a.stop();
  }, []);
  return done ? null : (
    <View
      pointerEvents="none"
      style={{ position: "absolute", inset: 0, zIndex: 20 }}
    >
      {Array.from({ length: 32 }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: ((i * 37) % 100) + "%",
            top: "18%",
            width: 6,
            height: 10,
            backgroundColor: colors[i % 6],
            opacity: progress.interpolate({
              inputRange: [0, 0.7, 1],
              outputRange: [1, 1, 0],
            }),
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-i * 5, 480 + i * 5],
                }),
              },
              {
                rotate: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", i * 85 + "deg"],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

const toneNames = ["Classic", "Chime", "Marimba", "Rise", "Digital", "Bell"];
const cues = [
  require("./assets/cue0.wav"),
  require("./assets/cue1.wav"),
  require("./assets/cue2.wav"),
  require("./assets/cue3.wav"),
  require("./assets/cue4.wav"),
];
function playCue(db, all, preview = false) {
  try {
    const key = all ? "fanfare" : "tick";
    if (db[key] === false && !preview) return;
    const player = createAudioPlayer(
      db[key + "File"] || cues[(all ? 3 : 0) + (db[key + "Index"] || 0)],
    );
    player.volume = db.volume ?? 0.5;
    player.play();
    const timeout = setTimeout(() => player.remove(), 5000);
    timeout?.unref?.();
  } catch {}
}
function SoundOption({ db, patch, all }) {
  const key = all ? "fanfare" : "tick",
    names = all ? ["Fanfare", "Fanfare Alt"] : ["Tick 1", "Tick 2", "Tick 3"];
  return (
    <>
      <Toggle
        title={all ? "Celebration sound" : "Tick sound"}
        value={db[key] !== false}
        on={(v) => patch({ [key]: v })}
      />
      <Choices
        items={names}
        value={db[key + "File"] ? null : names[db[key + "Index"] || 0]}
        on={(name) => {
          const next = {
            [key + "Index"]: names.indexOf(name),
            [key + "File"]: null,
          };
          patch(next);
          playCue({ ...db, ...next }, all, true);
        }}
      />
      <View style={row}>
        <Chip name="Preview" on={() => playCue(db, all, true)} />
        <Chip
          name={db[key + "File"] ? "Replace audio" : "Import audio"}
          on={async () => {
            try {
              const res = await Documents.getDocumentAsync({ type: "audio/*" });
              if (res.canceled) return;
              const src = new File(res.assets[0].uri);
              const dst = new File(
                Paths.document,
                key + "-" + uid() + "." + res.assets[0].name.split(".").pop(),
              );
              src.copy(dst);
              patch({ [key + "File"]: dst.uri });
            } catch {
              Alert.alert("Could not import audio");
            }
          }}
        />
      </View>
    </>
  );
}
function MoreSettings({ db, patch, section }) {
  const options = db.alarmOptions || {},
    write = (o) => patch({ alarmOptions: { ...options, ...o } });
  const [time, pick] = useState("");
  const alarms = [
    ...db.tasks
      .filter(
        (t) =>
          t.alarm && t.time && t.remind !== "Off" && !t.done && t.day >= date(),
      )
      .map((t) => t.name + " · " + t.day + " " + t.time),
    ...db.habits
      .filter((h) => !h.archived)
      .flatMap((h) =>
        [...(h.reminders || []), h]
          .filter((r) => r.alarm && r.time && r.remind !== "Off")
          .map((r) => h.name + " · " + r.time),
      ),
  ];
  const allow = async () => {
    if (db.alerts) return true;
    if (await requestAlerts()) {
      patch({ alerts: true });
      return true;
    }
    Alert.alert("Allow notifications in device settings");
    return false;
  };
  return (
    <>
      {section === "Archived habits" && (
        <>
          <T>{db.habits.filter((h) => h.archived).length} archived</T>
          <Archive {...{ db, patch }} />
        </>
      )}
      {section === "Daily reminders" && (
        <>
          <Toggle
            title="Habit check-ins"
            value={db.checkIn}
            on={async (checkIn) => {
              if (!checkIn || (await allow())) patch({ checkIn });
            }}
          />
          {db.checkIn && (
            <Times
              items={(db.checkTimes || ["09:00", "19:00"]).map((time) => ({
                time,
              }))}
              on={(items) => patch({ checkTimes: items.map((x) => x.time) })}
            />
          )}
          <Toggle
            title="Planning"
            value={db.planning}
            on={async (planning) => {
              if (!planning || (await allow())) patch({ planning });
            }}
          />
          {db.planning && (
            <>
              <Chip
                name={"Plan today · " + (db.morning || "08:00")}
                on={() => pick("morning")}
              />
              <Chip
                name={"Plan tomorrow · " + (db.evening || "21:00")}
                on={() => pick("evening")}
              />
              {!!time && (
                <Picker
                  mode="time"
                  value={
                    new Date(
                      date() +
                        "T" +
                        (db[time] || (time === "morning" ? "08:00" : "21:00")),
                    )
                  }
                  onDismiss={() => pick("")}
                  onValueChange={(_, d) => {
                    if (d)
                      patch({
                        [time]: timeOf(d.getHours() * 60 + d.getMinutes()),
                      });
                    if (Platform.OS === "android") pick("");
                  }}
                />
              )}
              <Toggle
                title="Weekly best day"
                value={db.bestDay !== false}
                on={(bestDay) => patch({ bestDay })}
              />
            </>
          )}
          <Toggle
            title="Task reminders"
            value={db.taskAlerts !== false}
            on={async (taskAlerts) => {
              if (!taskAlerts || (await allow())) patch({ taskAlerts });
            }}
          />
          <Toggle
            title="Use alarms for daily reminders"
            value={db.dailyAlarm}
            on={(dailyAlarm) => patch({ dailyAlarm })}
          />
          <Chip
            name="Notification settings"
            on={() => Linking.openSettings()}
          />
        </>
      )}
      {section === "Alarms" && (
        <>
          <T b>My alarms · {alarms.length}</T>
          {alarms.map((name, i) => (
            <T key={i} s={13}>
              {name}
            </T>
          ))}
          {widget?.alarmReady ? (
            <>
              <Toggle
                title="Enable alarms"
                value={options.enabled}
                on={async (enabled) => {
                  if (!enabled || (await allow())) write({ enabled });
                }}
              />
              <T s={13}>
                Alarms fall back to notifications without exact alarm access.
                Set an alarm on individual tasks and habits.
              </T>
              <Chip
                name={
                  widget.alarmReady()
                    ? "Exact alarms allowed"
                    : "Allow exact alarms"
                }
                on={() => widget.alarmAccess(false)}
              />
              <Chip
                name="Lock screen access"
                on={() => widget.alarmAccess(true)}
              />
              <T b>Alarm tone</T>
              <Choices
                items={toneNames}
                value={toneNames[options.tone || 0]}
                on={(x) => write({ tone: toneNames.indexOf(x) })}
              />
              <T b>Alarm volume</T>
              <Choices
                items={["25%", "50%", "75%", "Phone volume"]}
                value={
                  options.volume && options.volume < 1
                    ? options.volume * 100 + "%"
                    : "Phone volume"
                }
                on={(x) => write({ volume: parseInt(x) / 100 || 1 })}
              />
              <Toggle
                title="Gradual volume"
                value={options.ramp}
                on={(ramp) => write({ ramp })}
              />
              <Toggle
                title="Vibrate"
                value={options.vibrate !== false}
                on={(vibrate) => write({ vibrate })}
              />
              <T b>Ring for · minutes</T>
              <Choices
                items={[1, 3, 5, 10, 15]}
                value={options.ring || 5}
                on={(ring) => write({ ring })}
              />
              <CTA
                title="Test alarm in 5 seconds"
                n="bell"
                on={async () => {
                  if (!widget.alarmReady()) return widget.alarmAccess(false);
                  if (await allow())
                    await widget.alarms(
                      JSON.stringify({ ...options, test: true }),
                    );
                }}
              />
            </>
          ) : (
            <T>
              Standard notifications are used on this device. Ringing alarms
              need the Android native build.
            </T>
          )}
          <T b>Snooze · minutes</T>
          <Choices
            items={[5, 10, 15, 30]}
            value={options.snooze || 10}
            on={(snooze) => write({ snooze })}
          />
        </>
      )}
      {section === "Celebrations" && (
        <>
          <Toggle
            title="Confetti"
            value={db.confetti !== false}
            on={(confetti) => patch({ confetti })}
          />
          <T b>Sound volume</T>
          <Choices
            items={[0, 10, 25, 50, 75, 100]}
            value={(db.volume ?? 0.5) * 100}
            on={(x) => patch({ volume: x / 100 })}
          />
          <SoundOption {...{ db, patch }} />
          <SoundOption {...{ db, patch }} all />
        </>
      )}
      {section === "About" && <About />}
    </>
  );
}
function About() {
  const [id, set] = useState("");
  useEffect(() => {
    AsyncStorage.getItem("daymark-install").then((x) => {
      const next = x || uid();
      set(next);
      if (!x) AsyncStorage.setItem("daymark-install", next);
    });
  }, []);
  return (
    <>
      <T b>What's new · Daymark 1.5</T>
      <T>
        Start a session for a full-screen timer and optional music. Explore
        daily completion in Insights. Backups now use local files only.
      </T>
      <T b>Privacy</T>
      <T>
        Your planner stays on this device unless you share a copy. The optional
        install ID below is stored locally. Notifications and unlocked widgets
        may display titles.
      </T>
      <Chip
        name={"Copy install ID · " + id}
        on={() => Clipboard.setStringAsync(id)}
      />
      <Chip
        name="Share feedback or ideas"
        on={() => Share.share({ message: "Daymark 1.5 · My feedback\n" })}
      />
    </>
  );
}
const languages = {
  English: "en-US",
  हिन्दी: "hi-IN",
  Español: "es-ES",
  Français: "fr-FR",
  Deutsch: "de-DE",
  Português: "pt-BR",
  Italiano: "it-IT",
  Slovenčina: "sk-SK",
  Hrvatski: "hr-HR",
  Filipino: "fil-PH",
  ไทย: "th-TH",
  "Tiếng Việt": "vi-VN",
  "Bahasa Indonesia": "id-ID",
};
const labels = [
  "Today",
  "Plan",
  "Focus",
  "Habits",
  "Settings",
  "Tasks",
  "Timeline",
  "Week",
  "Grid",
  "Measure",
  "Tick",
  "Weekly",
  "Insights",
  "Add habit",
  "All",
  "Priority",
  "Completed",
  "Daily reminders",
  "Alarms",
  "Celebrations",
  "Language",
  "Appearance",
  "Open on",
  "Text style",
  "Week starts on",
  "Backup",
  "My tasks",
  "New task",
  "Create task",
  "New habit",
  "Create habit",
  "Save changes",
  "Daily habits",
  "Upcoming",
  "Inbox",
  "Overdue",
  "Dates",
  "Archived habits",
  "Local reminders",
  "Default reminder",
  "System",
  "Light",
  "Dark",
  "Task notes",
  "Project",
  "None",
  "Low",
  "Medium",
  "High",
  "Repeat",
  "Never",
  "Daily",
  "Monthly",
  "Yearly",
  "Custom",
  "Add note",
  "Category",
  "Reminder",
  "Duration in minutes",
  "Habit type",
  "Habit color",
  "Days per week",
  "Name",
  "Delete task",
  "Delete habit",
  "Archive habit",
  "Restore",
  "Journal",
  "Save entry",
  "Save note",
  "Mark complete",
  "Skip this day",
  "Clear entry",
  "Start session",
  "Pause",
  "About",
];
const words = {
  "hi-IN":
    "आज|योजना|फ़ोकस|आदतें|सेटिंग|कार्य|समयरेखा|सप्ताह|ग्रिड|माप|टिक|साप्ताहिक|विश्लेषण|आदत जोड़ें|सभी|प्राथमिकता|पूरे हुए|दैनिक रिमाइंडर|अलार्म|उत्सव|भाषा|रूप|शुरुआती पेज|फ़ॉन्ट|सप्ताह की शुरुआत|बैकअप|मेरे कार्य|नया कार्य|कार्य बनाएँ|नई आदत|आदत बनाएँ|सहेजें|दैनिक आदतें|आगामी|इनबॉक्स|विलंबित|तारीखें|संग्रहीत आदतें|स्थानीय रिमाइंडर|डिफ़ॉल्ट रिमाइंडर|सिस्टम|हल्का|गहरा|कार्य नोट्स|प्रोजेक्ट|कोई नहीं|कम|मध्यम|उच्च|दोहराएँ|कभी नहीं|रोज़|मासिक|वार्षिक|कस्टम|नोट जोड़ें|श्रेणी|रिमाइंडर|अवधि मिनटों में|आदत का प्रकार|आदत का रंग|सप्ताह में दिन|नाम|कार्य हटाएँ|आदत हटाएँ|संग्रह करें|बहाल करें|डायरी|प्रविष्टि सहेजें|नोट सहेजें|पूरा करें|दिन छोड़ें|प्रविष्टि हटाएँ|सत्र शुरू करें|रोकें|जानकारी",
  "es-ES":
    "Hoy|Plan|Enfoque|Hábitos|Ajustes|Tareas|Cronología|Semana|Cuadrícula|Medir|Marcar|Semanal|Análisis|Añadir hábito|Todo|Prioridad|Completado|Recordatorios diarios|Alarmas|Celebraciones|Idioma|Apariencia|Abrir en|Tipografía|Inicio de semana|Copia de seguridad|Mis tareas|Nueva tarea|Crear tarea|Nuevo hábito|Crear hábito|Guardar cambios|Hábitos diarios|Próximas|Bandeja|Atrasadas|Fechas|Hábitos archivados|Avisos locales|Aviso predeterminado|Sistema|Claro|Oscuro|Notas|Proyecto|Ninguna|Baja|Media|Alta|Repetir|Nunca|Diario|Mensual|Anual|Personalizado|Añadir nota|Categoría|Aviso|Duración en minutos|Tipo de hábito|Color del hábito|Días por semana|Nombre|Eliminar tarea|Eliminar hábito|Archivar|Restaurar|Diario|Guardar registro|Guardar nota|Completar|Saltar día|Borrar registro|Iniciar sesión|Pausa|Acerca de",
  "fr-FR":
    "Aujourd’hui|Plan|Focus|Habitudes|Réglages|Tâches|Chronologie|Semaine|Grille|Mesurer|Cocher|Par semaine|Bilan|Ajouter|Tout|Priorité|Terminé|Rappels|Alarmes|Fêtes|Langue",
  "de-DE":
    "Heute|Plan|Fokus|Routinen|Einstellungen|Aufgaben|Zeitplan|Woche|Raster|Messen|Haken|Wöchentlich|Statistik|Hinzufügen|Alle|Priorität|Erledigt|Erinnerungen|Wecker|Feiern|Sprache",
  "pt-BR":
    "Hoje|Plano|Foco|Hábitos|Ajustes|Tarefas|Linha do tempo|Semana|Grade|Medir|Marcar|Semanal|Análise|Novo hábito|Tudo|Prioridade|Concluído|Lembretes|Alarmes|Festas|Idioma",
  "it-IT":
    "Oggi|Piano|Focus|Abitudini|Impostazioni|Attività|Cronologia|Settimana|Griglia|Misura|Spunta|Settimanale",
  "sk-SK":
    "Dnes|Plán|Fokus|Návyky|Nastavenia|Úlohy|Časová os|Týždeň|Mriežka|Merať|Označiť|Týždenne",
  "hr-HR":
    "Danas|Plan|Fokus|Navike|Postavke|Zadaci|Raspored|Tjedan|Mreža|Mjera|Označi|Tjedno",
  "fil-PH":
    "Ngayon|Plano|Pokus|Gawi|Mga setting|Gawain|Iskedyul|Linggo|Grid|Sukat|Tsek|Lingguhan",
  "th-TH": "วันนี้|แผน|สมาธิ|นิสัย|ตั้งค่า|งาน|ไทม์ไลน์|สัปดาห์|ตาราง|วัด|ติ๊ก|รายสัปดาห์",
  "vi-VN":
    "Hôm nay|Kế hoạch|Tập trung|Thói quen|Cài đặt|Việc|Lịch|Tuần|Lưới|Đo|Đánh dấu|Hàng tuần",
  "id-ID":
    "Hari ini|Rencana|Fokus|Kebiasaan|Pengaturan|Tugas|Jadwal|Minggu|Kisi|Ukur|Centang|Mingguan",
};
function AppearanceOptions({ db, patch }) {
  const [query, search] = useState(null);
  return (
    <>
      <T b>Weight</T>
      <Choices
        items={["Regular", "Bold"]}
        value={db.weight || "Regular"}
        on={(weight) => patch({ weight })}
      />
      <T b>Accent</T>
      <Choices
        items={["Daymark", "Green", "Blue", "Purple"]}
        value={db.accent || "Daymark"}
        on={(accent) => patch({ accent })}
      />
      <Chip name="Language" on={() => search(query === null ? "" : null)} />
      {query !== null && (
        <>
          <Input
            placeholder="Search languages"
            value={query}
            onChangeText={search}
          />
          <Choices
            items={Object.keys(languages).filter((x) =>
              x.toLowerCase().includes(query.toLowerCase()),
            )}
            value={db.language || "English"}
            on={(language) => {
              patch({ language });
              search(null);
            }}
          />
        </>
      )}
      <Toggle
        title="Show time on task rows"
        value={db.showTimes !== false}
        on={(showTimes) => patch({ showTimes })}
      />
    </>
  );
}

function QuickTask({ day, save, immediate = false, dismiss, drafts, scope }) {
  const [value, change] = useState(
    () => drafts?.get(scope) ?? (immediate ? "" : null),
  );
  const set = (next) => {
    if (next === null) drafts?.delete(scope);
    else drafts?.set(scope, next);
    change(next);
  };
  const add = () => {
    if (value?.trim()) save(value.trim());
    dismiss?.();
    set(null);
  };
  return value == null ? (
    <B on={() => set("")}>
      <T s={13}>+ Add task</T>
    </B>
  ) : (
    <View style={row}>
      <View style={grow}>
        <Input
          autoFocus
          accessibilityLabel={"Quick task " + day}
          value={value}
          maxLength={180}
          onChangeText={set}
          onSubmitEditing={add}
        />
      </View>
      <Icon n={value.trim() ? "check" : "x"} label="Save quick task" on={add} />
    </View>
  );
}
