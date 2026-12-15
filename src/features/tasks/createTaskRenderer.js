import React from "react";
import { View } from "react-native";
import { row, grow } from "../../ui/theme";
import { Check, Icon } from "../../ui/Controls";
import { B } from "../../ui/Motion";
import { T, I } from "../../ui/Typography";
import { priority } from "./selectors";
import { fmt } from "../../domain/model";

function createTaskRenderer({
  db,
  line,
  updateTask,
  edit,
  muted,
  ink,
  teal,
  colors,
  tab,
  show,
  focus,
}) {
  const taskRow = (t) => {
    const p = db.projects.find((x) => x.id === t.p);
    return (
      <View
        key={t.id}
        style={{
          ...row,
          gap: 8,
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderColor: line,
        }}
      >
        <Check
          yes={!!t.done}
          on={() => updateTask(t, { done: !t.done })}
          label={(t.done ? "Reopen " : "Complete ") + t.name}
        />
        <B style={{ ...grow, gap: 5 }} on={() => edit("task", t)}>
          <T
            literal
            b
            s={16}
            c={t.done ? muted : ink}
            style={{ textDecorationLine: t.done ? "line-through" : "none" }}
          >
            {t.name}
          </T>
          {(priority(t) !== "None" ||
            p ||
            tab === "Plan" ||
            !!t.notes ||
            (!!t.time && db.showTimes !== false)) && (
            <View style={{ ...row, flexWrap: "wrap", gap: 7 }}>
              {!!t.time && db.showTimes !== false && (
                <T c={muted} s={13} style={{ fontVariant: ["tabular-nums"] }}>
                  {t.time}
                </T>
              )}
              {priority(t) !== "None" && (
                <T s={12} c={teal}>
                  {priority(t)}
                </T>
              )}
              {p && (
                <T literal s={12} c={colors[p.c]} b>
                  {p.name}
                </T>
              )}
              {tab === "Plan" && (
                <T s={12} c={muted}>
                  {t.day
                    ? fmt(t.day, { month: "short", day: "numeric" })
                    : "Inbox"}
                </T>
              )}
              {!!t.notes && <I n="align-left" s={13} c={muted} />}
            </View>
          )}
        </B>
        {!!t.subs?.length && (
          <B
            label={"Subtasks for " + t.name}
            style={{ ...row, minHeight: 42, gap: 4 }}
            on={() => show({ kind: "steps", id: t.id })}
          >
            <I n="check-square" c={muted} s={14} />
            <T c={muted} s={12}>
              {t.subs.filter((s) => s.done).length}/{t.subs.length}
            </T>
          </B>
        )}

        {!t.done && (
          <Icon
            n="play"
            bg={teal + "10"}
            c={teal}
            size={38}
            label={"Focus on " + t.name}
            on={() => focus(t)}
          />
        )}
      </View>
    );
  };
  return { taskRow };
}
export { createTaskRenderer };
