import React from "react";
import { useTheme, row, grow, between } from "../ui/theme";
import { B, Reduced } from "../ui/Motion";
import { Image, StyleSheet, View } from "react-native";
import {
  focusArt,
  Environment,
  environmentFor,
  effects,
} from "../features/focus/Environment";
import { Feedback } from "../ui/Feedback";

import { T } from "../ui/Typography";
import { clock } from "../domain/model";
import { Fold, Icon, CTA, Rail } from "../ui/Controls";
import { ask } from "../services/feedback";
import { Art } from "../ui/Artwork";

function FocusScreen({
  previewActive,
  db,
  setImmersive,
  toggleTimer,
  scene,
  remaining,
  patch,
  target,
  show,
  reset,
  setMinutesText,
  sessions,
  updateTask,
}) {
  const effect = environmentFor(db, scene);
  const reduced = React.useContext(Reduced);
  const { white, teal, line, muted } = useTheme();
  return (
    <>
      <B
        label="Open focus timer"
        on={() => (db.end ? setImmersive(true) : toggleTimer())}
        style={{
          borderRadius: 22,
          overflow: "hidden",
          aspectRatio: 1.42,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#182542",
        }}
      >
        <Environment scene={scene} effect={effect} playing={previewActive} />
        <View
          style={{
            backgroundColor: "#08192D66",
            ...StyleSheet.absoluteFill,
          }}
        />
        <View style={{ alignItems: "center", width: "90%", gap: 4 }}>
          <T b s={12} c="#FFE4B7" style={{ letterSpacing: 2 }}>
            {db.end
              ? "FOCUSING"
              : remaining === db.minutes * 60
                ? "FOCUS SESSION"
                : "PAUSED"}
          </T>
          <T
            b
            s={62}
            adjustsFontSizeToFit
            numberOfLines={1}
            c="#FFFFFF"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {clock(remaining)}
          </T>
        </View>
      </B>
      <View style={{ ...between, marginBottom: -10 }}>
        <T b s={19} numberOfLines={2} style={grow}>
          {target?.name || "Open focus"}
        </T>
        <Icon
          n="list"
          label="Choose focus task"
          on={() => show({ kind: "select" })}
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
        <Icon n="rotate-ccw" size={54} label="Reset timer" on={() => reset()} />
      </View>
      <Fold
        name="Scenery"
        icon="image"
        detail={
          ["Sunrise lake", "Aurora cabin"][scene] +
          " · " +
          (reduced ? "Still" : effect)
        }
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
              <Feedback value={scene === i}>
                <Image
                  source={focusArt[i]}
                  style={{ width: 40, height: 40, borderRadius: 11 }}
                />
              </Feedback>
              <T b s={13} style={grow}>
                {name}
              </T>
            </B>
          ))}
        </View>
        <T b>Atmosphere</T>
        <View style={{ ...row, flexWrap: "wrap" }}>
          {effects.map((name) => (
            <B
              key={name}
              label={name}
              selected={effect === name}
              on={() => patch({ focusEffect: name })}
            >
              <Feedback
                value={effect === name}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: effect === name ? teal : line,
                  backgroundColor: effect === name ? teal : white,
                }}
              >
                <T b s={14} c={effect === name ? white : teal}>
                  {name}
                </T>
              </Feedback>
            </B>
          ))}
        </View>
        {reduced && (
          <T s={13} c={muted}>
            Reduce Motion is on. Scenery will stay still.
          </T>
        )}
      </Fold>
      <View style={{ ...row, justifyContent: "center" }}>
        <Art i={10} size={26} />
        <T c={muted} s={14}>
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
  );
}
export { FocusScreen };
