import React from "react";
import { useTheme, between, row, grow, center } from "../ui/theme";
import { Landscape, Art } from "../ui/Artwork";
import { View } from "react-native";
import { T, I } from "../ui/Typography";
import { Bar, B } from "../ui/Motion";
import { Selector, Check, Empty } from "../ui/Controls";
import { Grid, HabitPanels } from "../features/habits/HabitPanels";
import { touch } from "../services/feedback";
import { recordHabit, stats, habitValue, startWeek } from "../domain/logic";
import { weekSummary, numeric } from "../features/habits/metrics";
import { shift, fmt } from "../domain/model";

function HabitsScreen({
  habitsDone,
  active,
  mode,
  show,
  category,
  setCategory,
  swipe,
  db,
  visible,
  today,
  saveLog,
  logDay,
  edit,
}) {
  const { card, soft, teal, colors, muted, paper, white, ink } = useTheme();
  return (
    <>
      <Landscape
        banner={2}
        style={{
          ...card,
          borderWidth: 0,
          minHeight: 128,
          justifyContent: "center",
          backgroundColor: soft,
        }}
      >
        <View style={{ width: "57%", gap: 5 }}>
          <T b s={15}>
            Daily progress
          </T>
          <T display b s={33}>
            {habitsDone} / {active.length}
          </T>
          <Bar n={habitsDone} total={active.length} />
        </View>
      </Landscape>
      <View style={between}>
        <Selector
          title={mode === "Week" ? "Last 7 days" : mode}
          label="Habit views"
          on={() => show({ kind: "habitViews" })}
        />
        <B
          style={{ ...row, gap: 6, minHeight: 44 }}
          on={() => show({ kind: "annual" })}
        >
          <I n="bar-chart-2" s={17} c={teal} />
          <T b s={14} c={teal}>
            Insights
          </T>
        </B>
      </View>
      {category !== "All" && (
        <B style={row} on={() => setCategory("All")}>
          <T s={13} c={teal}>
            {category}
          </T>
          <I n="x" s={15} />
        </B>
      )}

      <View
        style={{ gap: 12, marginTop: -6 }}
        {...(mode === "Measure" ? {} : swipe.panHandlers)}
      >
        {mode === "Grid" ? (
          <Grid db={{ ...db, habits: visible }} {...{ show, today }} />
        ) : mode === "Tick" || mode === "Measure" ? (
          <HabitPanels
            {...{
              mode,
              db,
              visible,
              show,
              saveLog,
              logDay,
              today,
              edit,
            }}
          />
        ) : (
          visible.map((h) => {
            const change = (d) => {
              touch();
              if ((h.type && h.type !== "Check") || d !== today)
                return logDay(h, d);
              saveLog(
                recordHabit(
                  h,
                  d,
                  h.log.includes(d) ? 0 : 1,
                  h.journal?.[d] || "",
                ),
              );
            };
            const c = colors[(h.color ?? h.i) % colors.length],
              info = stats(h, today, db.start);
            return (
              <View key={h.id} style={{ ...card, gap: 9, paddingVertical: 14 }}>
                <View style={row}>
                  <B
                    style={{ ...row, ...grow }}
                    on={() => show({ kind: "habitActions", id: h.id })}
                  >
                    <View
                      style={{
                        ...center,
                        backgroundColor: c + "16",
                        width: 44,
                        height: 44,
                        borderRadius: 15,
                      }}
                    >
                      {h.icon ? (
                        <I n={h.icon} c={c} />
                      ) : h.emoji ? (
                        <T s={24}>{h.emoji}</T>
                      ) : (
                        <Art i={h.i} />
                      )}
                    </View>
                    <View style={grow}>
                      <T literal b s={17}>
                        {h.name}
                      </T>
                      <T s={13} c={muted}>
                        {info.chain} {(h.weekly || 7) < 7 ? "week" : "day"}{" "}
                        streak
                        {h.category ? " · " + h.category : ""}
                        {mode === "Weekly"
                          ? " · " + weekSummary(h, today, db.start)
                          : ""}
                        {h.running ? " · Timing" : ""}
                      </T>
                    </View>
                  </B>
                  <Check
                    label={"Log " + h.name}
                    yes={h.log.includes(today)}
                    on={() => change(today)}
                  />
                </View>
                {numeric(h) && (
                  <T c={teal} s={13}>
                    {habitValue(h, today)} / {h.goal} {h.unit || "units"}
                  </T>
                )}

                <View style={{ ...row, gap: 3 }}>
                  {Array.from({ length: 7 }, (_, i) => {
                    const d =
                        mode === "Weekly"
                          ? shift(startWeek(today, db.start), i)
                          : shift(today, i - 6),
                      yes = h.log.includes(d);
                    return (
                      <B
                        key={d}
                        label={fmt(d)}
                        selected={yes}
                        style={{
                          ...center,
                          ...grow,
                          gap: 5,
                          paddingVertical: 3,
                        }}
                        on={() => d <= today && change(d)}
                      >
                        <T s={12} c={muted}>
                          {fmt(d, { weekday: "short" })[0]}
                        </T>
                        <View
                          style={{
                            ...center,
                            width: 28,
                            maxWidth: "100%",
                            height: 28,
                            backgroundColor: yes
                              ? c
                              : d === today
                                ? c + "12"
                                : paper,
                            borderRadius: 16,
                            borderWidth: d === today ? 1 : 0,
                            borderColor: c,
                          }}
                        >
                          {mode === "Weekly" && numeric(h) && d <= today ? (
                            <T s={11} c={yes ? white : ink}>
                              {habitValue(h, d)}
                            </T>
                          ) : yes ? (
                            <I n="check" c={white} s={16} />
                          ) : (
                            <T s={12}>{Number(d.slice(-2))}</T>
                          )}
                        </View>
                      </B>
                    );
                  })}
                </View>
              </View>
            );
          })
        )}
      </View>
      {!active.length && (
        <Empty
          art={7}
          title="Start small"
          detail="Add one thing you want to do every day."
        />
      )}
    </>
  );
}
export { HabitsScreen };
