import React, { useContext, useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";
import { Reduced } from "./Motion";

// Animate changes only. Preserve child identity, focus and touch targets.
export function Feedback({ value, position, children, style }) {
  const reduced = useContext(Reduced);
  const previous = useRef({ value, position });
  const progress = useRef(new Animated.Value(1)).current;
  const offset = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const old = previous.current;
    previous.current = { value, position };
    if (reduced) {
      progress.setValue(1);
      offset.setValue(0);
      return;
    }
    if (old.value === value && old.position === position) return;
    offset.setValue(
      position == null ? 0 : Math.sign(old.position - position) * 34,
    );
    progress.setValue(0);
    const animation = Animated.parallel([
      Animated.timing(offset, {
        toValue: 0,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: 235,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [value, position, reduced, progress, offset]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.72, 1],
          }),
          transform: [
            { translateY: offset },
            {
              scale: progress.interpolate({
                inputRange: [0, 0.65, 1],
                outputRange: [0.94, 1.025, 1],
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
