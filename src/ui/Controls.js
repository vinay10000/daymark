import React from "react";
import { useTheme, row, grow, center, between } from "./theme";
import { B, Reveal, Reduced, Pulse } from "./Motion";
import {
  StyleSheet,
  View,
  Animated,
  Easing,
  ScrollView,
  TextInput,
  Switch,
} from "react-native";
import { I, T } from "./Typography";
import { useState, useRef, useEffect } from "react";
import { Art } from "./Artwork";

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
        minHeight: 54,
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: line,
      }}
    >
      {icon && <I n={icon} s={19} c={teal} />}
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
  const { white, muted, teal, surface, prefs } = useTheme();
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
        backgroundColor: surface,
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
              backgroundColor: white,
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
            style={{ ...grow, ...center, paddingVertical: 10, minHeight: 40 }}
            on={() => on(item)}
          >
            <T
              b={i === index}
              s={14}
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
  const { teal, muted } = useTheme();
  return (
    <ScrollView
      horizontal
      style={{ flexGrow: 0 }}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 18, paddingHorizontal: 2 }}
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
      s={12}
      style={{ letterSpacing: 1.2, textTransform: "uppercase", marginTop: 10 }}
    >
      {children}
    </T>
  );
}
function Icon({ n, on, label, bg, c, size = 44 }) {
  const { ink, white } = useTheme();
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
      <I n={n} c={c} s={size >= 50 ? 24 : size <= 38 ? 17 : 20} />
    </B>
  );
}
function CTA({ title, on, n = "check", bg }) {
  const { white, teal } = useTheme();
  bg ??= teal;
  return (
    <B
      style={{
        ...row,
        ...center,
        borderRadius: 16,
        minHeight: 54,
        paddingHorizontal: 18,
        paddingVertical: 14,
        backgroundColor: bg,
      }}
      on={on}
    >
      <I n={n} c={white} s={19} />
      <T b s={16} style={{ flexShrink: 1, textAlign: "center" }} c={white}>
        {title}
      </T>
    </B>
  );
}
function Chip({ name, on, active = false, color }) {
  const { surface, ink, white, teal } = useTheme();
  color ??= teal;
  return (
    <B
      on={on}
      selected={active}
      style={{
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 11,
        backgroundColor: active ? color : surface,
      }}
    >
      <T b s={13} c={active ? white : ink}>
        {name}
      </T>
    </B>
  );
}

function Check({ yes, on, label }) {
  const { white, teal } = useTheme();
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
          borderColor: yes ? teal : "#859D96",
          borderRadius: 20,
          backgroundColor: yes ? teal : "transparent",
        }}
      >
        {yes && <I n="check" s={16} c={white} />}
      </Pulse>
    </B>
  );
}
function Empty({ title, detail, art = 8 }) {
  const { muted } = useTheme();
  return (
    <View style={{ ...center, paddingVertical: 30, gap: 9 }}>
      <Art i={art} size={68} />
      <T display s={21} b>
        {title}
      </T>
      <T c={muted} style={{ textAlign: "center" }}>
        {detail}
      </T>
    </View>
  );
}
function Input({ style, onFocus, onBlur, ...props }) {
  const [focused, setFocused] = useState(false);
  const { muted, teal, field } = useTheme();
  return (
    <TextInput
      placeholderTextColor={muted}
      selectionColor={teal}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[field, style, focused && { borderColor: teal }]}
      {...props}
    />
  );
}
function Toggle({ title, value, on }) {
  const { teal, line } = useTheme();
  return (
    <View style={between}>
      <T b style={grow}>
        {title}
      </T>
      <Switch
        trackColor={{ true: teal, false: line }}
        value={!!value}
        onValueChange={on}
      />
    </View>
  );
}

export {
  Icon,
  Fold,
  Input,
  Chip,
  CTA,
  Rail,
  Choices,
  Line,
  Toggle,
  SectionTitle,
  Check,
  Selector,
  Empty,
};
