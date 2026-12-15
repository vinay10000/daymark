import React, { useState, useRef } from "react";
import { useTheme, between, row, grow } from "../../ui/theme";
import { report, medals } from "../../domain/activity";
import { Sheet } from "../../ui/Sheet";
import { ScrollView, View, Pressable } from "react-native";
import { Chip } from "../../ui/Controls";
import { InsightPanel } from "./Insights";
import { T, I } from "../../ui/Typography";
import { fmt, shift } from "../../domain/model";
import { B, Bar } from "../../ui/Motion";
import { habitValue } from "../../domain/logic";
import { Art } from "../../ui/Artwork";

function YearInsights({ db, today, close, open }) {
  const [id, select] = useState(""),
    [selected, choose] = useState(today);
  const { card, teal, muted, orange, dark } = useTheme();
  const ref = useRef(null);
  const h = db.habits.find((x) => x.id === id);
  const data = React.useMemo(
    () => report(h ? [h] : db.habits, today, db.start),
    [db.habits, h, today, db.start],
  );
  const { columns, active, year, now, previous, through, peak, records } = data;
  const cells = columns.flatMap((c) => c.cells).filter(Boolean);
  const details = cells.find((x) => x.d === selected) || cells.at(-1);
  const shades = dark
    ? ["#243944", "#155749", "#23886C", "#48BC91", "#91F6C7"]
    : ["#E9EEEA", "#C6E9D8", "#83C9AD", "#329878", "#005B4D"];
  const rate = (v) => (v.rate == null ? "—" : v.rate + "%");
  return (
    <Sheet title="Insights" close={close}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 9 }}
      >
        <Chip name="All habits" active={!h} on={() => select("")} />
        {db.habits.map((x) => (
          <Chip
            key={x.id}
            name={x.name}
            active={x === h}
            on={() => select(x.id)}
          />
        ))}
      </ScrollView>
      <InsightPanel cells={cells} choose={choose} selected={selected} />
      <View style={{ ...card, gap: 9 }}>
        <View style={between}>
          <T display b s={22}>
            Last 365 days
          </T>
          <T c={teal} b>
            {rate(year)}
          </T>
        </View>
        <T c={muted} s={13}>
          {active} active {active === 1 ? "day" : "days"} · {year.done}{" "}
          {year.done === 1 ? "completion" : "completions"}
        </T>
        <View style={{ ...row, gap: 3 }}>
          <View style={{ paddingTop: 22, gap: 3 }}>
            {columns[0].cells.map((_, i) => (
              <T key={i} style={{ height: 16, width: 27 }} s={11} c={muted}>
                {i % 2 ? "" : fmt(shift(columns[0].w, i), { weekday: "short" })}
              </T>
            ))}
          </View>
          <ScrollView
            ref={ref}
            horizontal
            style={grow}
            onContentSizeChange={() =>
              ref.current?.scrollToEnd({ animated: false })
            }
            showsHorizontalScrollIndicator={false}
          >
            {columns.map((col) => (
              <View key={col.w} style={{ width: 19, gap: 3 }}>
                <T s={11} c={muted} style={{ height: 19, width: 42 }}>
                  {col.label}
                </T>
                {col.cells.map((x, i) =>
                  x ? (
                    <Pressable
                      key={x.d}
                      accessibilityLabel={
                        x.d + " " + x.done + " of " + x.n + " complete"
                      }
                      accessibilityRole="button"
                      onPress={() => choose(x.d)}
                      style={{
                        height: 16,
                        width: 16,
                        borderRadius: 4,
                        backgroundColor: shades[x.level],
                        borderWidth: details.d === x.d ? 2 : 0,
                        borderColor: orange,
                      }}
                    />
                  ) : (
                    <View key={i} style={{ height: 16 }} />
                  ),
                )}
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={between}>
          <T s={12} c={muted}>
            Less
          </T>
          {shades.map((c) => (
            <View
              key={c}
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                backgroundColor: c,
              }}
            />
          ))}
          <T s={12} c={muted}>
            More
          </T>
        </View>
        <T b>
          {fmt(details.d, { month: "long", day: "numeric", year: "numeric" })}
        </T>
        <T c={muted}>
          {details.n
            ? details.done + " of " + details.n + " goals met"
            : "No scheduled activity"}
        </T>
        {(h ? [h] : db.habits).map((item) => (
          <B
            key={item.id}
            on={() => open(item, details.d)}
            style={{ ...between, paddingVertical: 5 }}
          >
            <T literal style={grow}>
              {item.name}
            </T>
            <T c={teal} s={13}>
              {item.skips?.includes(details.d)
                ? "Skipped"
                : item.values?.[details.d] === -1
                  ? "Slip"
                  : item.unit
                    ? habitValue(item, details.d) + " " + item.unit
                    : item.log.includes(details.d)
                      ? "Complete"
                      : "Log"}
            </T>
            <I n="chevron-right" s={14} />
          </B>
        ))}
      </View>
      <View style={card}>
        <T b s={19}>
          Month comparison
        </T>
        <T s={13} c={muted}>
          Days 1–{through} of each month · skips excluded
        </T>
        {[
          ["This month", now],
          ["Last month", previous],
        ].map(([name, v]) => (
          <View key={name} style={{ gap: 6 }}>
            <View style={between}>
              <T>{name}</T>
              <T b>
                {v.done} / {v.n} · {rate(v)}
              </T>
            </View>
            <Bar n={v.done} total={v.n} />
          </View>
        ))}
        {now.n > 0 && previous.n > 0 && (
          <T c={teal} b>
            {now.rate > previous.rate ? "+" : ""}
            {now.rate - previous.rate} percentage points
          </T>
        )}
      </View>
      <View style={card}>
        <View style={row}>
          <Art i={10} size={38} />
          <T b s={19}>
            Personal records
          </T>
        </View>
        {peak.done > 0 ? (
          <T>
            Best day this year · {peak.d} · {peak.done} completed
          </T>
        ) : (
          <T c={muted}>Complete a habit to set your first record.</T>
        )}
        {records.map((r) => {
          let weekly = (r.h.weekly || 7) < 7,
            next = medals(weekly).find((n) => n > r.longest);
          return (
            <View key={r.h.id} style={{ gap: 5 }}>
              <T b>{r.h.name}</T>
              <T s={14}>
                Current {r.chain} · Best {r.longest} {weekly ? "weeks" : "days"}
              </T>
              {next && (
                <>
                  <Bar n={r.chain} total={next} />
                  <T c={muted} s={12}>
                    Next milestone · {next} {weekly ? "weeks" : "days"}
                  </T>
                </>
              )}
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}

export { YearInsights };
