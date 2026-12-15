import React from "react";
import { Sheet } from "../ui/Sheet";
import { View } from "react-native";
import { Line, Fold } from "../ui/Controls";
import { Archive } from "../features/habits/Archive";

function HabitViewSheets({
  sheet,
  close,
  mode,
  setMode,
  active,
  category,
  setCategory,
  show,
  db,
  patch,
}) {
  return (
    <>
      {sheet?.kind === "habitViews" && (
        <Sheet title="Habit views" close={close}>
          <View>
            {["Week", "Weekly", "Measure", "Tick", "Grid"].map((x, i) => (
              <Line
                key={x}
                icon={
                  ["clock", "calendar", "bar-chart", "check-circle", "grid"][i]
                }
                name={x === "Week" ? "Last 7 days" : x}
                detail={i === 1 ? "Calendar week" : undefined}
                selected={mode === x}
                on={() => {
                  setMode(x);
                  close();
                }}
              />
            ))}
          </View>
          {active.some((h) => h.category) && (
            <Fold name="Category" icon="tag" detail={category}>
              {[
                "All",
                ...new Set(active.map((h) => h.category).filter(Boolean)),
              ].map((x) => (
                <Line
                  key={x}
                  name={x}
                  selected={category === x}
                  on={() => {
                    setCategory(x);
                    close();
                  }}
                />
              ))}
            </Fold>
          )}
          <View>
            <Line
              name="Reorder habits"
              icon="move"
              on={() => show({ kind: "habitsOrder" })}
            />
            <Line
              name="Archived habits"
              icon="archive"
              on={() => show({ kind: "archive" })}
            />
          </View>
        </Sheet>
      )}
      {sheet?.kind === "archive" && (
        <Sheet title="Archived habits" close={close}>
          <Archive {...{ db, patch }} />
        </Sheet>
      )}
    </>
  );
}
export { HabitViewSheets };
