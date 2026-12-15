import * as N from "expo-notifications";
import { Alert, Platform } from "react-native";
N.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
export async function requestAlerts() {
  try {
    if (Platform.OS === "android")
      await N.setNotificationChannelAsync("planner", {
        name: "Daymark reminders",
        importance: N.AndroidImportance.HIGH,
      });
    await N.setNotificationCategoryAsync("daymarkReminder", [
      {
        identifier: "daymarkSnooze",
        buttonTitle: "Snooze",
        options: { opensAppToForeground: true },
      },
    ]);
    return (await N.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}
function nativeAlarms() {
  try {
    return Platform.OS === "android"
      ? require("expo").requireOptionalNativeModule("DayWidgets")
      : null;
  } catch {
    return null;
  }
}
let pending = Promise.resolve();
export function schedule(db) {
  pending = pending
    .catch(() => {})
    .then(async () => {
      const native = nativeAlarms();
      if (!db.alerts) {
        await native?.alarms?.(JSON.stringify({ events: [], options: {} }));
        await N.cancelAllScheduledNotificationsAsync();
        return;
      }
      const { date, shift } = require("../domain/model");
      const recent = date();
      const options = db.alarmOptions || {};
      const queue =
        db.taskAlerts === false
          ? []
          : db.tasks.filter((t) => t.slot !== "Note");
      for (let i = 0; i < 14; i++) {
        const day = shift(recent, i);
        const add = (name, time, id) =>
          queue.push({ name, time, id, day, alarm: !!db.dailyAlarm });
        for (const h of db.habits || []) {
          if (
            h.archived ||
            h.sample ||
            h.log.includes(day) ||
            h.skips?.includes(day)
          )
            continue;
          if (h.time) queue.push({ ...h, day });
          for (const r of h.reminders || [])
            queue.push({ id: h.id, name: h.name, ...r, day });
        }
        if (db.checkIn)
          for (const t of db.checkTimes || ["09:00", "19:00"])
            add("Check in with your habits", t, "check");
        if (db.planning) {
          add("Plan today", db.morning || "08:00", "morning");
          add("Plan tomorrow", db.evening || "21:00", "evening");
          if (
            db.bestDay !== false &&
            new Date(day + "T12:00").getDay() === ((db.start ?? 1) + 6) % 7
          ) {
            const days = Array.from({ length: 7 }, (_, j) => shift(day, j - 6));
            const scores = days.map(
              (d) =>
                (db.habits || []).filter(
                  (h) => !h.archived && h.log.includes(d),
                ).length + db.tasks.filter((t) => t.done && t.day === d).length,
            );
            const best = Math.max(...scores);
            add(
              best
                ? "Best day this week · " +
                    days[scores.indexOf(best)] +
                    " · " +
                    best +
                    " completed"
                : "Review your week",
              "20:00",
              "best",
            );
          }
        }
      }
      let all = queue
        .filter(
          (t) => t.day && t.time && !t.done && !t.sample && t.remind !== "Off",
        )
        .map((t) => ({
          id: t.id,
          at:
            new Date(t.day + "T" + t.time + ":00").getTime() -
            ({ "5m": 5, "15m": 15, "1h": 60, "1d": 1440 }[t.remind] || 0) *
              60000,
          title: t.name,
          alarm: t.alarm,
        }))
        .filter((e) => e.at > Date.now())
        .sort((a, b) => a.at - b.at);
      all = [...new Map(all.map((e) => [e.id + "-" + e.at, e])).values()];
      const rings =
        options.enabled && native?.alarmReady?.()
          ? all.filter((e) => e.alarm).slice(0, 100)
          : [];
      if (native?.alarms)
        await native.alarms(JSON.stringify({ events: rings, options }));
      let events = all.filter((e) => !rings.includes(e)).slice(0, 50);
      if (db.end > Date.now())
        events.push({
          id: "focus",
          at: db.end,
          title: "Focus complete. Take a break.",
        });
      let existing = await N.getAllScheduledNotificationsAsync();
      for (let e of events)
        e.key = "daymark-" + e.id + "-" + e.at + "-" + (options.snooze || 10);
      for (let x of existing)
        if (
          x.identifier.startsWith("daymark-") &&
          !events.some(
            (e) => e.key === x.identifier && e.title === x.content.title,
          )
        )
          await N.cancelScheduledNotificationAsync(x.identifier);
      for (let e of events)
        if (
          !existing.some(
            (x) => x.identifier === e.key && e.title === x.content.title,
          )
        )
          await N.scheduleNotificationAsync({
            identifier: e.key,
            content: {
              title: e.title,
              data: { snooze: options.snooze || 10 },
              sound: "default",
              categoryIdentifier: "daymarkReminder",
            },
            trigger: {
              type: N.SchedulableTriggerInputTypes.DATE,
              date: new Date(e.at),
              channelId: "planner",
            },
          });
    });
  return pending;
}

export function listenSnooze() {
  let last;
  const handle = async (response) => {
    if (
      response?.actionIdentifier !== "daymarkSnooze" ||
      last === response.notification.request.identifier
    )
      return;
    last = response.notification.request.identifier;
    try {
      await N.scheduleNotificationAsync({
        content: {
          title: response.notification.request.content.title || "Daymark",
          data: response.notification.request.content.data,
          sound: "default",
          categoryIdentifier: "daymarkReminder",
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds:
            (response.notification.request.content.data?.snooze || 10) * 60,
          repeats: false,
          channelId: "planner",
        },
      });
      N.clearLastNotificationResponse();
    } catch {
      Alert.alert("Could not snooze reminder");
    }
  };
  const listener = N.addNotificationResponseReceivedListener(handle);
  handle(N.getLastNotificationResponse());
  return () => listener.remove();
}
