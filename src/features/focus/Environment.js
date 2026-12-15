import React, { memo, useContext, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Easing,
  Image,
  StyleSheet,
  View,
} from "react-native";
import { Reduced } from "../../ui/Motion";

export const focusArt = [
  require("../../../assets/focusLake.jpg"),
  require("../../../assets/focusAurora.jpg"),
];
export const effects = ["Clouds", "Rain", "Fireflies", "Snow", "Still"];
export function environmentFor(db, scene) {
  return effects.includes(db.focusEffect)
    ? db.focusEffect
    : scene
      ? "Fireflies"
      : "Clouds";
}

// Stable positions keep the scenery independent of countdown renders.
function fraction(index, salt) {
  const n = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const Particle = memo(function Particle({
  index,
  effect,
  phase,
  width,
  height,
}) {
  const cloud = effect === "Clouds",
    rain = effect === "Rain",
    glow = effect === "Fireflies";
  const depth = fraction(index, 1);
  const size = cloud ? 75 + depth * 100 : rain ? 1.3 : 2 + depth * 4;
  const x = fraction(index, 2) * width,
    y = fraction(index, 3) * height;
  const offset = fraction(index, 4);
  // Interpolate a full loop with a staggered phase. The wrap is invisible.
  const steps = 48;
  const inputRange = Array.from({ length: steps + 1 }, (_, i) => i / steps);
  const curve = (fn) =>
    phase.interpolate({
      inputRange,
      outputRange: inputRange.map((t) => fn((t + offset) % 1)),
    });
  const wave = (t) => Math.sin(Math.PI * 2 * t);
  const translateX = curve((t) =>
    cloud
      ? -size + t * (width + size)
      : glow
        ? x + wave(t) * 26
        : rain
          ? x + 26 - 52 * t
          : x + wave(t) * 16,
  );
  const translateY = curve((t) =>
    cloud
      ? y * 0.32 + wave(t) * 4
      : glow
        ? y + wave(t * 2) * 13
        : -30 + t * (height + 60),
  );
  const opacity = curve((t) =>
    glow
      ? 0.08 + 0.9 * Math.pow((1 + wave(t * 2)) / 2, 2)
      : Math.max(0, Math.min(1, (t - 0.025) * 12, (0.975 - t) * 12)) *
        (cloud ? 0.24 : rain ? 0.44 : 0.82) *
        (0.45 + depth * 0.55),
  );
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        opacity,
        transform: [
          { translateX },
          { translateY },
          { rotate: rain ? "6deg" : "0deg" },
        ],
      }}
    >
      {cloud ? (
        <View
          style={{
            width: size,
            height: size * 0.14,
            borderRadius: 100,
            backgroundColor: "#FFF7E8",
          }}
        >
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: "16%",
              width: size * 0.39,
              height: size * 0.24,
              borderRadius: 100,
              backgroundColor: "#FFF7E8",
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: "42%",
              width: size * 0.36,
              height: size * 0.32,
              borderRadius: 100,
              backgroundColor: "#FFF7E8",
            }}
          />
        </View>
      ) : (
        <View
          style={{
            width: size,
            height: rain ? 12 + depth * 17 : size,
            borderRadius: 8,
            backgroundColor: glow ? "#FFF6AF" : "#F2FBFF",
          }}
        >
          {glow &&
            [2.5, 4].map((scale) => (
              <View
                key={scale}
                style={{
                  position: "absolute",
                  width: size * scale,
                  height: size * scale,
                  left: (size * (1 - scale)) / 2,
                  top: (size * (1 - scale)) / 2,
                  borderRadius: 20,
                  backgroundColor: "#FFD85628",
                }}
              />
            ))}
        </View>
      )}
    </Animated.View>
  );
});

const Weather = memo(function Weather({ effect, width, height, playing }) {
  const phase = useRef(new Animated.Value(0)).current;
  const [active, setActive] = useState(AppState.currentState !== "background");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setActive(state === "active"),
    );
    return () => sub.remove();
  }, []);
  const duration = { Clouds: 36000, Rain: 1550, Fireflies: 7600, Snow: 10500 }[
    effect
  ];
  useEffect(() => {
    if (!active || !playing) return;
    const loop = Animated.loop(
      Animated.timing(phase, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [active, playing, phase, duration]);
  const count = { Clouds: 5, Rain: 56, Fireflies: 27, Snow: 45 }[effect];
  return (
    <View testID={"weather-" + effect} style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, index) => (
        <Particle key={index} {...{ index, effect, phase, width, height }} />
      ))}
    </View>
  );
});

export const Environment = memo(function Environment({
  scene,
  effect,
  playing,
}) {
  const reduced = useContext(Reduced);
  const [bounds, measure] = useState(null);
  return (
    <View
      testID="focus-environment"
      pointerEvents="none"
      accessible={false}
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      onLayout={(e) => measure(e.nativeEvent.layout)}
    >
      <Image
        resizeMode="cover"
        source={focusArt[scene]}
        style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
      />
      {!reduced && effect !== "Still" && bounds && (
        <Weather
          key={effect}
          width={bounds.width}
          height={bounds.height}
          playing={playing}
          effect={effect}
        />
      )}
    </View>
  );
});
