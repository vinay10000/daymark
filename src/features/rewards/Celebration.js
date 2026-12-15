import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import React from "react";
import { useTheme, row, grow } from "../../ui/theme";
import { useEffect, useRef, useState } from "react";
import { B, Reduced } from "../../ui/Motion";
import { Art } from "../../ui/Artwork";
import { View, Share, Animated } from "react-native";
import { T, I } from "../../ui/Typography";
import { order, fmt } from "../../domain/model";
import { Sheet } from "../../ui/Sheet";
import { CTA, Chip } from "../../ui/Controls";
import { captureRef } from "react-native-view-shot";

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

function Perfect({ db, today, edit, close }) {
  const ref = useRef(),
    { card, teal } = useTheme();
  const items = db.tasks
    .filter((t) => t.day === today && t.slot !== "Note")
    .sort(order);
  return (
    <Sheet title="A perfect day" close={close}>
      <View ref={ref} collapsable={false} style={card}>
        <T display b s={24} c={teal}>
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

export { Celebration, MotionConfetti, Perfect };
