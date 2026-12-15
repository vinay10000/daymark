import { Environment } from "./Environment";
import { Feedback } from "../../ui/Feedback";
import { ask } from "../../services/feedback";
import React from "react";
import {
  useWindowDimensions,
  Animated,
  Easing,
  AppState,
  Modal,
  View,
} from "react-native";
import { Reduced, B } from "../../ui/Motion";
import { useRef, useEffect } from "react";
import { createAudioPlayer } from "expo-audio";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { between } from "../../ui/theme";
import { I, T } from "../../ui/Typography";
import { clock } from "../../domain/model";

function SessionScreen({
  running,
  remaining,
  total,
  scene,
  effect,
  endSession,
  music,
  toggleMusic,
  toggleTimer,
  minimize,
}) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(
    width * 0.81,
    Math.max(120, Math.min(height * 0.48, height - 250)),
    365,
  );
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
    const player = createAudioPlayer(require("../../../assets/drift.m4a"));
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
    backgroundColor: "#0D223CC9",
  };
  return (
    <Modal
      testID="active-session"
      visible
      animationType={reduced ? "none" : "fade"}
      onRequestClose={minimize}
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: "#10243E" }}>
        <StatusBar hidden />
        <Environment scene={scene} effect={effect} playing={running} />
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
          <View style={{ flex: 1 }} />
          <View
            style={{
              width: size,
              height: size,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: size / 2,
              backgroundColor: "#081B31A6",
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
                  backgroundColor: "#FFE1A2",
                  borderWidth: 1,
                  borderColor: "#FFFFFF",
                }}
              />
            </View>
            <Feedback value={running}>
              <T b s={12} c="#FFEDCA" style={{ letterSpacing: 3 }}>
                {running ? "FOCUS" : "PAUSED"}
              </T>
            </Feedback>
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
          </View>
          <View style={{ flex: 1 }} />
          <View
            style={{
              width: "100%",
              maxWidth: 380,
              flexDirection: "row",
              gap: 12,
              marginBottom: 10,
            }}
          >
            <B
              label={running ? "Pause" : "Resume"}
              on={toggleTimer}
              style={{
                flex: 1,
                backgroundColor: "#FFE4AA",
                minHeight: 58,
                justifyContent: "center",
                borderRadius: 18,
              }}
            >
              <Feedback
                value={running}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <I n={running ? "pause" : "play"} c="#142842" />
                <T
                  b
                  s={17}
                  c="#142842"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{ flexShrink: 1 }}
                >
                  {running ? "Pause" : "Resume"}
                </T>
              </Feedback>
            </B>
            <B
              label="End session"
              on={() =>
                ask(
                  "End this session without counting it as completed?",
                  endSession,
                  "End session",
                )
              }
              style={{
                ...glass,
                width: 106,
                minHeight: 58,
                borderRadius: 18,
                flexDirection: "row",
                gap: 7,
              }}
            >
              <I n="square" s={17} c="#FFFFFF" />
              <T
                b
                c="#FFFFFF"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ flexShrink: 1 }}
              >
                End
              </T>
            </B>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export { SessionScreen };
