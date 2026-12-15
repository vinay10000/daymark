import React from "react";
import { Log } from "../features/habits/Log";
import { YearInsights } from "../features/habits/YearInsights";
import { Insights } from "../features/habits/Insights";

function HabitInsightsSheets({
  sheet,
  h,
  saveLog,
  close,
  db,
  active,
  today,
  logDay,
  edit,
}) {
  return (
    <>
      {sheet?.kind === "log" && h && (
        <Log h={h} d={sheet.d} save={saveLog} close={close} />
      )}
      {sheet?.kind === "annual" && (
        <YearInsights
          db={{ ...db, habits: active }}
          today={today}
          close={close}
          open={logDay}
        />
      )}
      {sheet?.kind === "insights" && h && (
        <Insights
          editHabit={() => edit("habit", h)}
          h={h}
          today={today}
          start={db.start}
          close={close}
          open={(d) => logDay(h, d)}
        />
      )}
    </>
  );
}
export { HabitInsightsSheets };
