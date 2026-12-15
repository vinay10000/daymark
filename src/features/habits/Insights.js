import React, { useState } from "react";
import { useTheme, between, row, center, grow } from "../../ui/theme";
import { View, Pressable, StyleSheet } from "react-native";
import { T } from "../../ui/Typography";
import { Chip, Icon } from "../../ui/Controls";
import { fmt, shift, date, pad } from "../../domain/model";
import { stats, startWeek, habitValue } from "../../domain/logic";
import { Sheet } from "../../ui/Sheet";
import { Bar, B } from "../../ui/Motion";
import { contrastInk } from "../tasks/Timeline";
import { HabitHistory } from "./HabitPanels";

function InsightPanel({ cells, choose, selected }) {
  const [range, setRange] = useState(7);
  const period = cells.slice(-range);
  const done = period.reduce((n, x) => n + x.done, 0);
  const possible = period.reduce((n, x) => n + x.n, 0);
  const { teal, soft, muted, card } = useTheme();
  return (
    <View style={{ ...card, gap: 14 }}>
      <View style={{ ...between, flexWrap: "wrap", rowGap: 10 }}>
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
          backgroundColor: "#13483E",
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
                    ...StyleSheet.absoluteFill,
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
      <T literal display b s={23}>
        {h.name}
      </T>
      {!!h.description && <T>{h.description}</T>}
      <View style={{ ...card, backgroundColor: "#103E41", gap: 12 }}>
        <View style={between}>
          <T b s={38} c="#FFFFFF">
            {s.rate}%
          </T>
          <T style={{ flexShrink: 1, textAlign: "right" }} c="#CCF0DF">
            {s.wins} days complete
          </T>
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

export { InsightPanel, Insights };
