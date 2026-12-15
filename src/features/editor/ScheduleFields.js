import Picker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { useTheme, row, grow } from "../../ui/theme";
import { T } from "../../ui/Typography";
import { Choices, Input, Fold, Chip, Toggle, Icon } from "../../ui/Controls";
import { View, Platform } from "react-native";
import { HabitOptions } from "./HabitOptions";
import { timeOf, minutes } from "../../domain/logic";
import { date } from "../../domain/model";

function ScheduleFields({ v, update, habit }) {
  const [pick, choose] = useState(null);
  const { prefs } = useTheme();
  return (
    <>
      {habit && (
        <>
          <T b>Habit type</T>
          <Choices
            items={["Check", "Measure", "Time", "Quit"]}
            value={v.type || "Check"}
            on={(type) =>
              update({
                type,
                multiple: false,
                unit: type === "Time" ? "seconds" : "",
                goal: type === "Time" ? 300 : 1,
              })
            }
          />
          {["Measure", "Time"].includes(v.type) && (
            <View style={row}>
              <View style={grow}>
                <T>Daily target</T>
                <Input
                  keyboardType="decimal-pad"
                  value={String(v.goal ?? "")}
                  onChangeText={(goal) => update({ goal })}
                />
              </View>
              <View style={grow}>
                <T>Unit</T>
                {v.type === "Time" ? (
                  <T>Seconds</T>
                ) : (
                  <Input
                    placeholder="pages, km…"
                    maxLength={20}
                    value={v.unit || ""}
                    onChangeText={(unit) => update({ unit })}
                  />
                )}
              </View>
            </View>
          )}
          <HabitOptions {...{ v, update }} />
        </>
      )}
      {!habit && (
        <>
          <Fold
            name="Subtasks"
            icon="check-square"
            detail={
              v.steps != null
                ? v.steps.split("\n").filter(Boolean).length
                : v.subs?.length || 0
            }
          >
            <T b>Subtasks · one per line</T>
            <Input
              multiline
              placeholder="Break it into steps"
              value={v.steps ?? (v.subs || []).map((x) => x.name).join("\n")}
              onChangeText={(steps) => update({ steps })}
            />
          </Fold>
          <Fold
            name="Repeat"
            icon="repeat"
            detail={v.cadence || (v.repeat ? "Custom" : "Never")}
          >
            <Choices
              items={[
                "Never",
                "Daily",
                "Weekly",
                "Monthly",
                "Yearly",
                "Custom",
              ]}
              value={v.cadence || (v.repeat ? "Custom" : "Never")}
              on={(cadence) =>
                update({
                  cadence,
                  repeat: { Never: 0, Weekly: 7, Custom: 2 }[cadence] ?? 1,
                })
              }
            />
            {(!v.cadence || v.cadence === "Custom") && (
              <>
                <T b>Repeat every N days · 0 for once</T>
                <Input
                  keyboardType="number-pad"
                  maxLength={4}
                  value={String(v.repeat ?? 0)}
                  onChangeText={(repeat) =>
                    update({
                      repeat,
                      cadence: Number(repeat) ? "Custom" : "Never",
                    })
                  }
                />
              </>
            )}
            {Number(v.repeat) > 0 && (
              <View style={row}>
                <Chip
                  name={v.until ? "Until " + v.until : "Set end date"}
                  on={() => choose("date")}
                />
                <Chip name="No end" on={() => update({ until: "" })} />
              </View>
            )}
          </Fold>
        </>
      )}
      <Fold
        name={habit ? "Schedule & reminders" : "Duration & reminder"}
        icon="clock"
        detail={
          habit
            ? [
                v.time,
                v.reminders?.length ? v.reminders.length + " alerts" : "",
              ]
                .filter(Boolean)
                .join(" · ") || "Off"
            : (v.duration || 30) +
              " min" +
              (v.time ? " · " + (v.remind || "At time") : "")
        }
      >
        {habit && (
          <>
            <View style={row}>
              <Chip
                name={v.time || "Schedule daily"}
                on={() => choose("time")}
              />
              {!!v.time && (
                <Chip name="Remove time" on={() => update({ time: "" })} />
              )}
            </View>

            <T b>Daily reminders</T>
            {v.reminders?.some((r) => r.alarm) &&
              !prefs.alarmOptions?.enabled && (
                <T s={13}>Enable alarms in Settings for a ringing alert.</T>
              )}
            <Times
              alarms
              items={v.reminders || []}
              on={(reminders) => update({ reminders })}
            />
            {!prefs.alerts && (
              <T s={13}>
                Enable local reminders in Settings to receive alerts.
              </T>
            )}
          </>
        )}
        <Choices
          items={["1m", "15m", "30m", "45m", "1h", "3h"]}
          on={(x) =>
            update({ duration: parseInt(x) * (x.endsWith("h") ? 60 : 1) })
          }
        />
        {!!v.time && (
          <T b>
            {v.time} →{" "}
            {timeOf((minutes(v.time) + Number(v.duration || 30)) % 1440)}
          </T>
        )}
        <T b>Duration in minutes</T>
        <Input
          keyboardType="number-pad"
          maxLength={4}
          value={String(v.duration ?? 30)}
          onChangeText={(duration) => update({ duration })}
        />
        {!!v.time && (
          <>
            <Toggle
              title="Ring as alarm"
              value={v.alarm}
              on={(alarm) => update({ alarm })}
            />
            <T b>Reminder</T>
            <Choices
              items={["Off", "At time", "5m", "15m", "1h", "1d"]}
              value={v.remind || "At time"}
              on={(remind) => update({ remind })}
            />
          </>
        )}
      </Fold>
      {!!pick && (
        <Picker
          mode={pick}
          value={
            new Date(
              (v.until || v.day || date()) + "T" + (v.time || "09:00") + ":00",
            )
          }
          onDismiss={() => choose(null)}
          onValueChange={(_, d) => {
            update(
              pick === "date"
                ? { until: date(d) }
                : { time: timeOf(d.getHours() * 60 + d.getMinutes()) },
            );
            if (Platform.OS === "android") choose(null);
          }}
        />
      )}
    </>
  );
}
function Times({ items, on, alarms = false }) {
  const [index, pick] = useState(-1);
  return (
    <>
      {items.map((r, i) => (
        <View key={i} style={row}>
          <Chip name={r.time} on={() => pick(i)} />
          {alarms && (
            <Chip
              name={r.alarm ? "Alarm" : "Notification"}
              active={!!r.alarm}
              on={() =>
                on(
                  items.map((x, j) =>
                    i === j ? { ...x, alarm: !x.alarm } : x,
                  ),
                )
              }
            />
          )}
          <Icon
            label="Remove reminder"
            n="trash"
            on={() => on(items.filter((_, j) => i !== j))}
          />
        </View>
      ))}
      <Chip name="+ Add reminder" on={() => pick(items.length)} />
      {index >= 0 && (
        <Picker
          mode="time"
          value={new Date(date() + "T" + (items[index]?.time || "09:00"))}
          onDismiss={() => pick(-1)}
          onValueChange={(_, d) => {
            if (!d) return;
            const time = timeOf(d.getHours() * 60 + d.getMinutes());
            let next = [...items];
            next[index] = { ...items[index], time };
            on(
              next.filter(
                (x, i) => next.findIndex((y) => y.time === x.time) === i,
              ),
            );
            if (Platform.OS === "android") pick(-1);
          }}
        />
      )}
      {index >= 0 && Platform.OS === "ios" && (
        <Chip name="Done" on={() => pick(-1)} />
      )}
    </>
  );
}

export { ScheduleFields, Times };
