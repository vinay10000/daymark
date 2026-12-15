import React, { useState, useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  Easing,
  View,
} from "react-native";
import { useTheme } from "./theme";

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

export { B, Reveal, Reduced, Pulse, Bar, MotionProvider };
