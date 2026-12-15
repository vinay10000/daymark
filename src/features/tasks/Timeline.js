import { readCalendarDay } from "../../services/calendar";
import * as Sharing from "expo-sharing";
import React from "react";
import { useTheme, row, grow, between, center } from "../../ui/theme";
import { useState, useRef } from "react";
import { PanResponder, View, Alert, Share } from "react-native";
import { B } from "../../ui/Motion";
import { T, I } from "../../ui/Typography";
import { timeOf, minutes, gaps, startWeek } from "../../domain/logic";
import { Check, Icon, Chip, Line, Input, CTA } from "../../ui/Controls";
import { shift, date, fmt, uid } from "../../domain/model";
import { Sheet } from "../../ui/Sheet";
import { ask } from "../../services/feedback";
import { captureRef } from "react-native-view-shot";

function contrastInk(c) {
  return ["#096454", "#23578B", "#71398D", "#176239"].includes(c)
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
          borderStyle: b.gap ? "dashed" : "solid",
          borderWidth: b.gap ? 1 : 0,
          borderColor: card.borderColor,
        }}
      >
        <T b s={14} style={{ fontVariant: ["tabular-nums"] }} c={teal}>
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
      const data = await readCalendarDay(day);
      if (!data) {
        put([]);
        return Alert.alert("Allow calendar access to display events");
      }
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
                Alert.alert(
                  "Show calendar events?",
                  "Daymark reads event titles and times for this day. They stay in the open timeline and can appear in a timeline you share. Daymark does not edit your calendar.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Continue", onPress: importEvents },
                  ],
                );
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
        style={{ backgroundColor: paper, paddingVertical: 6, gap: 8 }}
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

export { contrastInk, Timeline, Hours };
