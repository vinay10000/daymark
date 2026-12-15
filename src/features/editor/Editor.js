import Picker from "@react-native-community/datetimepicker";
import React from "react";
import { useTheme, row, between, center } from "../../ui/theme";
import { useState } from "react";
import { Alert, View, Platform, Modal } from "react-native";
import { date, fmt, pad, shift } from "../../domain/model";
import { numeric } from "../habits/metrics";
import { recordHabit, habitValue } from "../../domain/logic";
import { requestAlerts } from "../../services/alerts";
import { Sheet } from "../../ui/Sheet";
import {
  CTA,
  Input,
  Rail,
  Icon,
  Fold,
  Choices,
  Line,
  Chip,
} from "../../ui/Controls";
import { T, I } from "../../ui/Typography";
import { B } from "../../ui/Motion";
import { priority } from "../tasks/selectors";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ScheduleFields } from "./ScheduleFields";
import { Decorations } from "./Decorations";
import { ask } from "../../services/feedback";

function Editor({ enableAlerts, kind, item, db, close, save, remove }) {
  const { dark, muted, paper, field } = useTheme();
  const [full, expand] = useState(false);
  const [v, set] = useState(item),
    [pick, choose] = useState("");
  const task = kind === "task",
    habit = kind === "habit",
    update = (o) => set((prev) => ({ ...prev, ...o }));
  const submit = () => {
    if (!v.name.trim()) return Alert.alert("Enter a name first");
    if (
      kind === "project" &&
      db.projects.some(
        (x) =>
          x.id !== v.id && x.name.toLowerCase() === v.name.trim().toLowerCase(),
      )
    )
      return Alert.alert("Project already exists");
    if (
      (task || habit) &&
      (!Number.isInteger(Number(v.duration ?? 30)) ||
        Number(v.duration ?? 30) < 1 ||
        Number(v.duration ?? 30) > 1440)
    )
      return Alert.alert("Choose a duration from 1 to 1440 minutes");
    if (habit && ["Time", "Measure"].includes(v.type) && !(Number(v.goal) > 0))
      return Alert.alert("Enter a target above zero");
    if (
      task &&
      v.repeat &&
      Number(v.repeat) !== 0 &&
      (!v.day ||
        !Number.isInteger(+v.repeat) ||
        +v.repeat < 0 ||
        (v.until && v.until < v.day))
    )
      return Alert.alert("Check the date and repeat interval");
    let fresh = { ...v, name: v.name.trim(), sample: false };
    if (task && (item.day !== v.day || item.cadence !== v.cadence))
      delete fresh.anchorDay;
    if (task && v.slot && v.slot !== "Task in list" && (!v.day || !v.time))
      return Alert.alert("Choose a date and time for a timeline entry");
    if (habit && v.multiple && !(Number(v.goal) >= 1))
      return Alert.alert("Set a daily count");
    if (habit)
      Object.assign(fresh, {
        goal: Number(v.goal) || 1,
        created: v.created || [...v.log, date()].sort()[0],
      });
    if (
      habit &&
      item.id &&
      Number(item.goal || 1) !== fresh.goal &&
      (numeric(fresh) || fresh.multiple)
    ) {
      const d = date();
      if (
        !item.skips?.includes(d) &&
        (item.log.includes(d) || item.values?.[d] != null)
      )
        fresh = recordHabit(
          fresh,
          d,
          habitValue(item, d),
          item.journal?.[d] || "",
        );
    }
    if (task) {
      if (fresh.slot === "Note") {
        fresh.remind = "Off";
        fresh.alarm = false;
        fresh.repeat = 0;
        fresh.cadence = "Never";
        fresh.done = false;
      }
      fresh.repeat = Number(fresh.repeat) || 0;
      if (v.steps != null) {
        const matches = new Map();
        for (const step of v.subs || []) {
          if (!matches.has(step.name)) matches.set(step.name, []);
          matches.get(step.name).push(step);
        }
        fresh.subs = v.steps
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean)
          .map((name, i) => ({
            name,
            done: v.done || !!matches.get(name)?.shift()?.done,
          }));
      }
      delete fresh.steps;
    }
    if (
      !db.alerts &&
      (fresh.reminders?.length ||
        fresh.alarm ||
        (fresh.time && fresh.remind !== "Off" && fresh.slot !== "Note")) &&
      !fresh.archived
    )
      requestAlerts().then((ok) => {
        if (ok) enableAlerts();
        else Alert.alert("Allow notifications to receive reminders");
      });
    save(fresh);
  };
  return (
    <Sheet
      close={close}
      title={(item.id ? "Edit " : "New ") + kind}
      footer={
        <CTA title={item.id ? "Save changes" : "Create " + kind} on={submit} />
      }
    >
      {kind === "project" && !item.id && (
        <T c={muted} s={14}>
          Group related tasks in a list you can open from Plan.
        </T>
      )}
      <Input
        style={{
          ...field,
          fontSize: Math.max(18, field.fontSize),
          paddingVertical: 16,
        }}
        accessibilityLabel="Name"
        placeholder={task ? "What needs doing?" : "Name your " + kind}
        value={v.name}
        maxLength={task ? 180 : 50}
        onChangeText={(name) => update({ name })}
      />
      {task && (
        <>
          <View style={row}>
            {["date", "time"].map((mode, i) => (
              <B
                key={mode}
                style={{
                  ...row,
                  backgroundColor: paper,
                  padding: 12,
                  borderRadius: 14,
                  flex: 1,
                }}
                on={() => choose(mode)}
              >
                <I n={i ? "clock" : "calendar"} s={17} />
                <T s={14}>
                  {i
                    ? v.time || "Set time"
                    : v.day
                      ? fmt(v.day, {
                          month: "short",
                          day: "numeric",
                          year: "2-digit",
                        })
                      : "Inbox"}
                </T>
              </B>
            ))}
          </View>
          {!!pick && (
            <Picker
              mode={pick}
              themeVariant={dark ? "dark" : "light"}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              value={
                new Date((v.day || date()) + "T" + (v.time || "09:00") + ":00")
              }
              onDismiss={() => choose("")}
              onValueChange={(_, d) => {
                update(
                  pick === "date"
                    ? { day: date(d) }
                    : {
                        time: pad(d.getHours()) + ":" + pad(d.getMinutes()),
                        day: v.day || date(),
                      },
                );
                if (Platform.OS === "android") choose("");
              }}
            />
          )}
          <View style={{ ...row, flexWrap: "wrap" }}>
            <Rail
              items={["Today", "Tomorrow", "Inbox"]}
              value={
                v.day === date()
                  ? "Today"
                  : v.day === shift(date(), 1)
                    ? "Tomorrow"
                    : !v.day
                      ? "Inbox"
                      : ""
              }
              on={(x) => {
                choose("");
                update(
                  x === "Inbox"
                    ? { day: "", time: "" }
                    : { day: shift(date(), x === "Tomorrow" ? 1 : 0) },
                );
              }}
            />
            {!!v.time && (
              <Icon
                label="Clear time"
                n="x-circle"
                on={() => update({ time: "" })}
              />
            )}
          </View>

          <Fold
            name="Project & priority"
            icon="flag"
            detail={
              [
                db.projects.find((p) => p.id === v.p)?.name,
                priority(v) !== "None" ? priority(v) : "",
              ]
                .filter(Boolean)
                .join(" · ") || "None"
            }
          >
            <T b>Priority</T>

            <Choices
              items={["None", "Low", "Medium", "High"]}
              value={priority(v)}
              on={(priority) => update({ priority, star: priority === "High" })}
            />
            <T b>Project</T>
            <View>
              {[{ name: "None", id: "" }, ...db.projects].map((p) => (
                <Line
                  key={p.id}
                  name={p.name}
                  selected={p.id === v.p}
                  on={() => update({ p: p.id })}
                />
              ))}
            </View>
          </Fold>
          {v.slot || v.time ? (
            <Fold
              name="Plan entry"
              icon="layers"
              detail={v.slot || "Task in list"}
            >
              <Choices
                items={["Timeline task", "Note", "Task in list"]}
                value={v.slot || "Task in list"}
                on={(slot) =>
                  update({ slot, done: slot === "Note" ? false : v.done })
                }
              />
            </Fold>
          ) : null}

          <Fold name="Notes" icon="align-left" detail={v.notes?.trim() || ""}>
            <B on={() => expand(true)} style={between}>
              <T b>Expand notes</T>
              <I n="maximize-2" s={18} />
            </B>
            {full && (
              <Modal
                visible
                animationType="slide"
                onRequestClose={() => expand(false)}
              >
                <SafeAreaProvider>
                  <SafeAreaView
                    style={{
                      flex: 1,
                      padding: 20,
                      gap: 16,
                      backgroundColor: paper,
                    }}
                  >
                    <View style={between}>
                      <T b s={22}>
                        Task notes
                      </T>
                      <Chip name="Done" active on={() => expand(false)} />
                    </View>
                    <Input
                      value={v.notes}
                      multiline
                      maxLength={5000}
                      placeholder="Notes"
                      style={{ ...field, flex: 1, textAlignVertical: "top" }}
                      onChangeText={(notes) => update({ notes })}
                    />
                  </SafeAreaView>
                </SafeAreaProvider>
              </Modal>
            )}
            <Input
              placeholder="Notes"
              multiline
              maxLength={5000}
              value={v.notes}
              style={{
                ...field,
                minHeight: 80,
                maxHeight: 240,
                textAlignVertical: "top",
              }}
              onChangeText={(notes) => update({ notes })}
            />
          </Fold>
        </>
      )}
      {(task || habit) && (
        <ScheduleFields v={v} update={update} habit={habit} />
      )}
      {!task && <Decorations {...{ v, habit, update }} />}

      {habit && item.id && (
        <Chip
          name={v.archived ? "Restore habit" : "Archive habit"}
          on={() => save({ ...item, archived: !item.archived, running: 0 })}
        />
      )}

      {!!item.id && (
        <B
          on={() =>
            kind === "project"
              ? remove()
              : ask("Delete this " + kind + "?", remove)
          }
          style={{ ...center, padding: 10 }}
        >
          <T b c={dark ? "#FFA18F" : "#AB3B2B"}>
            Delete {kind}
          </T>
        </B>
      )}
    </Sheet>
  );
}

export { Editor };
