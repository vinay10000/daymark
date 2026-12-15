import React from "react";
import { Sheet } from "../ui/Sheet";
import { Reorder } from "../ui/Reorder";
import { View } from "react-native";
import { row, grow } from "../ui/theme";
import { Check, Line, CTA } from "../ui/Controls";
import { T } from "../ui/Typography";
import { Hours } from "../features/tasks/Timeline";
import { timeOf } from "../domain/logic";

function TaskSheets({
  sheet,
  close,
  listTasks,
  patch,
  db,
  selected,
  updateTask,
  edit,
}) {
  return (
    <>
      {["tasksOrder", "habitsOrder"].includes(sheet?.kind) && (
        <Sheet title="Reorder" close={close}>
          {sheet.kind === "tasksOrder" ? (
            <Reorder
              items={listTasks}
              save={(tasks) =>
                patch({
                  tasks: [
                    ...tasks,
                    ...db.tasks.filter((t) => !listTasks.includes(t)),
                  ],
                  manual: true,
                })
              }
            />
          ) : (
            <Reorder items={db.habits} save={(habits) => patch({ habits })} />
          )}
        </Sheet>
      )}
      {sheet?.kind === "steps" && selected && (
        <Sheet title={selected.name} close={close}>
          {selected.subs.map((s, i) => (
            <View key={i} style={row}>
              <Check
                label={s.name}
                yes={s.done}
                on={() => {
                  const subs = selected.subs.map((x, j) =>
                    j === i ? { ...x, done: !x.done } : x,
                  );
                  updateTask(selected, {
                    subs,
                    done: subs.every((x) => x.done),
                  });
                }}
              />
              <T literal style={grow}>
                {s.name}
              </T>
            </View>
          ))}
        </Sheet>
      )}
      {sheet?.kind === "hours" && <Hours {...{ db, patch, close }} />}
      {sheet?.kind === "gap" && (
        <Sheet title={"Free at " + timeOf(sheet.b.at)} close={close}>
          <T>{sheet.b.duration} minutes available</T>
          {db.tasks
            .filter(
              (t) =>
                !t.done &&
                !t.time &&
                Number(t.duration || 30) <= sheet.b.duration,
            )
            .map((t) => (
              <Line
                icon="check-square"
                key={t.id}
                name={t.name}
                on={() => {
                  updateTask(t, {
                    day: sheet.day,
                    time: timeOf(sheet.b.at),
                  });
                  close();
                }}
              />
            ))}
          {["Timeline task", "Note"].map((slot) => (
            <Line
              icon={slot === "Note" ? "file-text" : "clock"}
              key={slot}
              name={slot}
              on={() =>
                edit("task", {
                  name: "",
                  p: "",
                  notes: "",
                  slot,
                  day: sheet.day,
                  time: timeOf(sheet.b.at),
                  duration: Math.min(60, sheet.b.duration),
                  remind: "Off",
                })
              }
            />
          ))}
          <CTA
            title="New task here"
            on={() =>
              edit("task", {
                name: "",
                notes: "",
                day: sheet.day,
                time: timeOf(sheet.b.at),
                p: "",
                duration: Math.min(sheet.b.duration, 30),
              })
            }
          />
        </Sheet>
      )}
    </>
  );
}
export { TaskSheets };
