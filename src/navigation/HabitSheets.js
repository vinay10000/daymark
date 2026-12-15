import React from "react";
import { Sheet } from "../ui/Sheet";
import { View } from "react-native";
import { Line } from "../ui/Controls";
import { numeric } from "../features/habits/metrics";
import { habitValue, recordHabit } from "../domain/logic";
import { ask } from "../services/feedback";

function HabitSheets({ sheet, h, close, logDay, today, show, edit, saveLog }) {
  return (
    <>
      {sheet?.kind === "habitActions" && h && (
        <Sheet title={h.name} close={close}>
          <View>
            <Line
              name="Log & notes"
              icon="edit-3"
              on={() => logDay(h, today)}
            />
            <Line
              name="Habit insights"
              icon="bar-chart-2"
              on={() => show({ kind: "insights", id: h.id })}
            />
            <Line
              name="Edit habit"
              icon="sliders"
              on={() => edit("habit", h)}
            />
            {numeric(h) && !h.running && habitValue(h, today) > 0 && (
              <Line
                name="Reset today"
                icon="rotate-ccw"
                on={() =>
                  ask(
                    "Reset today’s amount?",
                    () =>
                      saveLog(
                        recordHabit(h, today, 0, h.journal?.[today] || ""),
                      ),
                    "Reset",
                  )
                }
              />
            )}
          </View>
        </Sheet>
      )}
    </>
  );
}
export { HabitSheets };
