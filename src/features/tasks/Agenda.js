import React, { useState } from "react";
import { useTheme, row, grow, between } from "../../ui/theme";
import { priority, rank } from "./selectors";
import { View } from "react-native";
import { T } from "../../ui/Typography";
import { Check, Line, Choices, Icon } from "../../ui/Controls";
import { B, Reveal } from "../../ui/Motion";
import { shift, fmt, uid } from "../../domain/model";
import { QuickTask } from "./QuickTask";

function Grouped({ db, tasks, taskRow, updateTask, group = "Order" }) {
  const [expanded, set] = useState(false),
    { teal, muted } = useTheme();
  const done = tasks.filter((t) => t.done),
    pending = tasks.filter((t) => !t.done);
  const groups = new Map();
  for (const t of pending) {
    const k =
      group === "Priority"
        ? priority(t) + " priority"
        : group === "Lists"
          ? db.projects.find((p) => p.id === t.p)?.name || "My tasks"
          : "";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  return (
    <>
      {[...groups].map(([name, items]) => (
        <View key={name}>
          {!!name && (
            <T b s={13} c={muted}>
              {name}
            </T>
          )}
          {items.map((t) => (
            <View key={t.id}>
              {taskRow(t)}
              {t.subs?.map((s, i) => (
                <View
                  key={i}
                  style={{ ...row, paddingLeft: 34, paddingVertical: 5 }}
                >
                  <Check
                    label={s.name}
                    yes={!!s.done}
                    on={() => {
                      let subs = t.subs.map((x, j) =>
                        i === j ? { ...x, done: !x.done } : x,
                      );
                      updateTask(t, { subs, done: subs.every((x) => x.done) });
                    }}
                  />
                  <T literal style={grow} s={13}>
                    {s.name}
                  </T>
                </View>
              ))}
            </View>
          ))}
        </View>
      ))}
      {!!done.length && (
        <>
          {!pending.length && (
            <T b c={teal}>
              All done · {done.length} completed
            </T>
          )}
          <Line
            expanded={expanded}
            name={
              (expanded ? "Hide completed" : "Completed") + " · " + done.length
            }
            on={() => set(!expanded)}
          />
          {expanded && done.map(taskRow)}
        </>
      )}
    </>
  );
}
function Agenda({ db, edit, tasks, today, patch, ...props }) {
  const [quick, openQuick] = useState("");
  const [group, choose] = useState("Priority"),
    [offset, move] = useState(0),
    { muted, card, orange } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <Choices items={["Priority", "Lists"]} value={group} on={choose} />
      <View style={between}>
        <Icon label="Earlier" n="chevron-left" on={() => move(offset - 7)} />
        <B on={() => move(0)}>
          <T b>{offset ? "Back to today" : "Today"}</T>
        </B>
        <Icon label="Later" n="chevron-right" on={() => move(offset + 7)} />
      </View>
      {Array.from({ length: 7 }, (_, i) => {
        const day = shift(today, offset + 3 - i),
          rows = tasks
            .filter((t) => t.day === day)
            .sort((a, b) => rank(b) - rank(a)),
          n = rows.filter((t) => t.done).length;
        return (
          <View key={day} style={card}>
            <View style={between}>
              <T b c={day < today && n < rows.length ? orange : muted}>
                {day === today
                  ? "Today"
                  : fmt(day, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                · {n}/{rows.length}
              </T>
              <Icon
                n="plus"
                label={"Add on " + day}
                on={() => openQuick(quick === day ? "" : day)}
              />
            </View>
            <Grouped {...props} db={db} tasks={rows} group={group} />
            {quick === day && (
              <Reveal style={{ gap: 8 }}>
                <QuickTask
                  immediate
                  dismiss={() => openQuick("")}
                  day={day}
                  save={(name) =>
                    patch({
                      tasks: [
                        ...db.tasks,
                        {
                          id: uid(),
                          name,
                          day,
                          notes: "",
                          time: "",
                          p: "",
                          done: false,
                          remind: db.defaultAlert || "At time",
                        },
                      ],
                    })
                  }
                />
                <Line
                  icon="sliders"
                  name="More details"

                  on={() =>
                    edit("task", {
                      name: "",
                      day,
                      time: "",
                      notes: "",
                      p: "",
                      remind: db.defaultAlert || "At time",
                    })
                  }
                />
              </Reveal>
            )}
          </View>
        );
      })}
    </View>
  );
}

export { Agenda, Grouped };
