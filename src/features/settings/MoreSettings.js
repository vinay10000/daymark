import * as Documents from "expo-document-picker";
import Picker from "@react-native-community/datetimepicker";
import React from "react";
import { Toggle, Choices, Chip, CTA } from "../../ui/Controls";
import { playCue, toneNames } from "../../services/audio";
import { View, Alert, Platform, Linking, Share } from "react-native";
import { row } from "../../ui/theme";
import { File, Paths } from "expo-file-system";
import { uid, date } from "../../domain/model";
import { useState } from "react";
import { requestAlerts } from "../../services/alerts";
import { T } from "../../ui/Typography";
import { Archive } from "../habits/Archive";
import { Times } from "../editor/ScheduleFields";
import { timeOf } from "../../domain/logic";
import { widget } from "../../services/widget";

function SoundOption({ db, patch, all }) {
  const key = all ? "fanfare" : "tick",
    names = all ? ["Fanfare", "Fanfare Alt"] : ["Tick 1", "Tick 2", "Tick 3"];
  return (
    <>
      <Toggle
        title={all ? "Celebration sound" : "Tick sound"}
        value={db[key] !== false}
        on={(v) => patch({ [key]: v })}
      />
      <Choices
        items={names}
        value={db[key + "File"] ? null : names[db[key + "Index"] || 0]}
        on={(name) => {
          const next = {
            [key + "Index"]: names.indexOf(name),
            [key + "File"]: null,
          };
          patch(next);
          playCue({ ...db, ...next }, all, true);
        }}
      />
      <View style={row}>
        <Chip name="Preview" on={() => playCue(db, all, true)} />
        <Chip
          name={db[key + "File"] ? "Replace audio" : "Import audio"}
          on={async () => {
            try {
              const res = await Documents.getDocumentAsync({ type: "audio/*" });
              if (res.canceled) return;
              const src = new File(res.assets[0].uri);
              const dst = new File(
                Paths.document,
                key + "-" + uid() + "." + res.assets[0].name.split(".").pop(),
              );
              src.copy(dst);
              patch({ [key + "File"]: dst.uri });
            } catch {
              Alert.alert("Could not import audio");
            }
          }}
        />
      </View>
    </>
  );
}
function MoreSettings({ db, patch, section }) {
  const options = db.alarmOptions || {},
    write = (o) => patch({ alarmOptions: { ...options, ...o } });
  const [time, pick] = useState("");
  const alarms = [
    ...db.tasks
      .filter(
        (t) =>
          t.alarm && t.time && t.remind !== "Off" && !t.done && t.day >= date(),
      )
      .map((t) => t.name + " · " + t.day + " " + t.time),
    ...db.habits
      .filter((h) => !h.archived)
      .flatMap((h) =>
        [...(h.reminders || []), h]
          .filter((r) => r.alarm && r.time && r.remind !== "Off")
          .map((r) => h.name + " · " + r.time),
      ),
  ];
  const allow = async () => {
    if (db.alerts) return true;
    if (await requestAlerts()) {
      patch({ alerts: true });
      return true;
    }
    Alert.alert("Allow notifications in device settings");
    return false;
  };
  return (
    <>
      {section === "Archived habits" && (
        <>
          <T>{db.habits.filter((h) => h.archived).length} archived</T>
          <Archive {...{ db, patch }} />
        </>
      )}
      {section === "Daily reminders" && (
        <>
          <Toggle
            title="Habit check-ins"
            value={db.checkIn}
            on={async (checkIn) => {
              if (!checkIn || (await allow())) patch({ checkIn });
            }}
          />
          {db.checkIn && (
            <Times
              items={(db.checkTimes || ["09:00", "19:00"]).map((time) => ({
                time,
              }))}
              on={(items) => patch({ checkTimes: items.map((x) => x.time) })}
            />
          )}
          <Toggle
            title="Planning"
            value={db.planning}
            on={async (planning) => {
              if (!planning || (await allow())) patch({ planning });
            }}
          />
          {db.planning && (
            <>
              <Chip
                name={"Plan today · " + (db.morning || "08:00")}
                on={() => pick("morning")}
              />
              <Chip
                name={"Plan tomorrow · " + (db.evening || "21:00")}
                on={() => pick("evening")}
              />
              {!!time && (
                <Picker
                  mode="time"
                  value={
                    new Date(
                      date() +
                        "T" +
                        (db[time] || (time === "morning" ? "08:00" : "21:00")),
                    )
                  }
                  onDismiss={() => pick("")}
                  onValueChange={(_, d) => {
                    if (d)
                      patch({
                        [time]: timeOf(d.getHours() * 60 + d.getMinutes()),
                      });
                    if (Platform.OS === "android") pick("");
                  }}
                />
              )}
              <Toggle
                title="Weekly best day"
                value={db.bestDay !== false}
                on={(bestDay) => patch({ bestDay })}
              />
            </>
          )}
          <Toggle
            title="Task reminders"
            value={db.taskAlerts !== false}
            on={async (taskAlerts) => {
              if (!taskAlerts || (await allow())) patch({ taskAlerts });
            }}
          />
          <Toggle
            title="Use alarms for daily reminders"
            value={db.dailyAlarm}
            on={(dailyAlarm) => patch({ dailyAlarm })}
          />
          <Chip
            name="Notification settings"
            on={() => Linking.openSettings()}
          />
        </>
      )}
      {section === "Alarms" && (
        <>
          <T b>My alarms · {alarms.length}</T>
          {alarms.map((name, i) => (
            <T key={i} s={13}>
              {name}
            </T>
          ))}
          {widget?.alarmReady ? (
            <>
              <Toggle
                title="Enable alarms"
                value={options.enabled}
                on={async (enabled) => {
                  if (!enabled || (await allow())) write({ enabled });
                }}
              />
              <T s={13}>
                Alarms fall back to notifications without exact alarm access.
                Set an alarm on individual tasks and habits.
              </T>
              <Chip
                name={
                  widget.alarmReady()
                    ? "Exact alarms allowed"
                    : "Allow exact alarms"
                }
                on={() => widget.alarmAccess()}
              />

              <T b>Alarm tone</T>
              <Choices
                items={toneNames}
                value={toneNames[options.tone || 0]}
                on={(x) => write({ tone: toneNames.indexOf(x) })}
              />
              <T b>Alarm volume</T>
              <Choices
                items={["25%", "50%", "75%", "Phone volume"]}
                value={
                  options.volume && options.volume < 1
                    ? options.volume * 100 + "%"
                    : "Phone volume"
                }
                on={(x) => write({ volume: parseInt(x) / 100 || 1 })}
              />
              <Toggle
                title="Gradual volume"
                value={options.ramp}
                on={(ramp) => write({ ramp })}
              />
              <Toggle
                title="Vibrate"
                value={options.vibrate !== false}
                on={(vibrate) => write({ vibrate })}
              />
              <T b>Ring for · minutes</T>
              <Choices
                items={[1, 3, 5, 10, 15]}
                value={options.ring || 5}
                on={(ring) => write({ ring })}
              />
              <CTA
                title="Test alarm in 5 seconds"
                n="bell"
                on={async () => {
                  if (!widget.alarmReady()) return widget.alarmAccess();
                  if (await allow())
                    await widget.alarms(
                      JSON.stringify({ ...options, test: true }),
                    );
                }}
              />
            </>
          ) : (
            <T>
              Standard notifications are used on this device. Ringing alarms
              need the Android native build.
            </T>
          )}
          <T b>Snooze · minutes</T>
          <Choices
            items={[5, 10, 15, 30]}
            value={options.snooze || 10}
            on={(snooze) => write({ snooze })}
          />
        </>
      )}
      {section === "Celebrations" && (
        <>
          <Toggle
            title="Confetti"
            value={db.confetti !== false}
            on={(confetti) => patch({ confetti })}
          />
          <T b>Sound volume</T>
          <Choices
            items={[0, 10, 25, 50, 75, 100]}
            value={(db.volume ?? 0.5) * 100}
            on={(x) => patch({ volume: x / 100 })}
          />
          <SoundOption {...{ db, patch }} />
          <SoundOption {...{ db, patch }} all />
        </>
      )}
      {section === "About" && <About />}
    </>
  );
}
function About() {
  const open = async (page) => {
    const url = "https://vinay10000.github.io/daymark/" + page + "/";
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Open in your browser", url);
    }
  };
  return (
    <>
      <T b>What's new · Daymark 1.6.1</T>
      <T>
        Reorder Today with the sliders beside the date. In Focus, open Scenery
        to choose clouds, rain, snow or fireflies. Pause or end a session from
        the bottom of the timer.
      </T>
      <T b>Privacy</T>
      <T>
        Planner data stays on this device unless you share it. Notifications,
        alarms and widgets may show titles. Exported backups are unencrypted.
      </T>
      <Chip name="Privacy policy" on={() => open("privacy")} />
      <Chip name="Help and support" on={() => open("support")} />
      <Chip
        name="Share feedback or ideas"
        on={() => Share.share({ message: "Daymark 1.6.1 · My feedback\n" })}
      />
    </>
  );
}

export { MoreSettings };
