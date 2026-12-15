import React from "react";
import { useTheme, row, grow, center, between } from "../../ui/theme";
import { numeric, weekSummary, weekValues, sum } from "./metrics";
import { T } from "../../ui/Typography";
import { startWeek, recordHabit, stats, habitValue } from "../../domain/logic";
import { View, ScrollView } from "react-native";
import { B } from "../../ui/Motion";
import { Chip, Check, Icon } from "../../ui/Controls";
import { fmt, shift } from "../../domain/model";
import { contrastInk } from "../tasks/Timeline";
import { medals } from "../../domain/activity";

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

export { HabitHistory, Grid, HabitPanels };
