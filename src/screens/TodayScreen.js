import { homeLayout } from "../features/home/layout";
import { Feedback } from "../ui/Feedback";
import React from "react";
import { useTheme, row, grow, center, between } from "../ui/theme";
import { selectDay } from "../features/tasks/selectTasks";
import { View } from "react-native";
import { shift, fmt } from "../domain/model";
import { B, Bar } from "../ui/Motion";
import { T, I } from "../ui/Typography";
import { Icon } from "../ui/Controls";
import { Landscape, Art } from "../ui/Artwork";

function TodayScreen({
  listTasks,
  day,
  db,
  setDay,
  today,
  dark,
  edit,
  focus,
  taskRow,
  toggle,
  expanded,
  navigate,
  habitsDone,
  active,
}) {
  const { teal, white, muted, ink, orange, paper, card, soft } = useTheme();
  const { week, daily, next, done, todo } = selectDay({
    listTasks,
    day,
    start: db.start,
  });
  const { order, hidden } = homeLayout(db.homeLayout);
  const sections = {
    week: () => (
      <>
        <View style={{ ...row, gap: 3 }}>
          {Array.from({ length: 7 }, (_, i) => {
            let d = shift(week, i),
              a = d === day;
            return (
              <B
                key={d}
                on={() => setDay(d)}
                label={fmt(d)}
                selected={a}
                style={{
                  ...grow,
                  ...center,
                  gap: 4,
                  backgroundColor: a
                    ? teal
                    : d === today
                      ? soft
                      : "transparent",
                  borderRadius: 22,
                  paddingVertical: 8,
                }}
              >
                <T b s={12} c={a ? white : muted}>
                  {fmt(d, { weekday: "short" }).slice(0, 2)}
                </T>
                <Feedback value={a}>
                  <T b s={18} c={a ? white : d === today ? teal : ink}>
                    {Number(d.slice(-2))}
                  </T>
                </Feedback>
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 4,
                    backgroundColor: listTasks.some(
                      (t) => t.day === d && !t.done,
                    )
                      ? a
                        ? "#FFAF69"
                        : orange
                      : "transparent",
                  }}
                />
              </B>
            );
          })}
        </View>
        <View style={{ ...between, marginTop: -13, marginBottom: -6 }}>
          <Icon
            n="chevron-left"
            size={38}
            bg="transparent"
            label="Previous week"
            on={() => setDay(shift(day, -7))}
          />
          <B on={() => setDay(today)}>
            <T b c={teal} s={13}>
              {day === today
                ? fmt(day, { month: "long", year: "numeric" })
                : "Back to today"}
            </T>
          </B>
          <Icon
            n="chevron-right"
            size={38}
            bg="transparent"
            label="Next week"
            on={() => setDay(shift(day, 7))}
          />
        </View>
      </>
    ),
    next: () => (
      <>
        <View
          style={{
            borderRadius: 21,
            overflow: "hidden",
            backgroundColor: dark ? paper : "#FFD8A8",
          }}
        >
          <Landscape
            banner={0}
            style={{
              padding: 18,
              minHeight: 165,
              justifyContent: "space-between",
              gap: 19,
            }}
          >
            <View
              style={{
                gap: 6,
                alignItems: "flex-start",
                width: "68%",
              }}
            >
              <T b s={11} style={{ letterSpacing: 1.6 }}>
                {next
                  ? "UP NEXT"
                  : daily.length
                    ? "DAY COMPLETE"
                    : "A FRESH START"}
              </T>
              <B on={() => (next ? edit("task", next) : edit("task"))}>
                <T b s={23} numberOfLines={2}>
                  {next?.name ||
                    (daily.length ? "All caught up" : "Plan your day")}
                </T>
              </B>
            </View>
            <B
              on={() => (next ? focus(next) : edit("task"))}
              style={{
                ...row,
                alignSelf: "flex-start",
                backgroundColor: teal,
                borderRadius: 14,
                paddingVertical: 11,
                paddingHorizontal: 16,
              }}
            >
              <I n={next ? "play" : "plus"} c={white} s={16} />
              <T b c={white} s={14}>
                {next ? "Start focus" : "New task"}
              </T>
            </B>
          </Landscape>
        </View>
      </>
    ),
    tasks: () => (
      <>
        <View style={{ gap: 10, marginBottom: -9 }}>
          <View style={between}>
            <T display b s={23}>
              My tasks
            </T>
            <T c={muted} s={13}>
              {done.length} of {daily.length} done
            </T>
          </View>
          <Bar n={done.length} total={daily.length} />
        </View>
        <View style={!daily.length ? { display: "none" } : null}>
          {todo.map(taskRow)}
          {done.length > 0 && (
            <B
              on={() => toggle(!expanded)}
              style={{ ...row, paddingVertical: 17 }}
            >
              <I n={expanded ? "chevron-down" : "chevron-right"} s={18} />
              <T b>Completed · {done.length}</T>
            </B>
          )}
          {expanded && done.map(taskRow)}
        </View>
      </>
    ),
    habits: () => (
      <>
        <B style={{ ...card, ...between }} on={() => navigate("Habits")}>
          <Art i={7} />
          <T b style={grow}>
            Daily habits
          </T>
          <T c={teal}>
            {habitsDone} / {active.length}
          </T>
          <I n="chevron-right" s={18} />
        </B>
      </>
    ),
  };
  return order
    .filter((id) => !hidden.includes(id))
    .map((id) => <React.Fragment key={id}>{sections[id]()}</React.Fragment>);
}
export { TodayScreen };
