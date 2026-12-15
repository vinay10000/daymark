import { schedule } from "./src/services/alerts";
import * as N from "expo-notifications";
jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  getAllScheduledNotificationsAsync: async () => [
    { identifier: "daymark-deleted" },
  ],
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  SchedulableTriggerInputTypes: { DATE: "date" },
}));
test("queue future real tasks and timer, drop stale reminders", async () => {
  const t = { name: "Plan", id: "t", day: "2099-05-05", time: "09:15" };
  await schedule({
    alerts: true,
    end: Date.now() + 60000,
    tasks: [
      t,
      { ...t, done: true },
      { ...t, sample: true },
      { ...t, day: "2000-01-01" },
    ],
  });
  expect(N.scheduleNotificationAsync).toHaveBeenCalledTimes(2);
  expect(N.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
    "daymark-deleted",
  );
});
test("snooze schedules a single ten minute alert", async () => {
  N.addNotificationResponseReceivedListener = jest.fn(() => ({
    remove: jest.fn(),
  }));
  N.getLastNotificationResponse = () => ({
    actionIdentifier: "daymarkSnooze",
    notification: {
      request: { identifier: "abc", content: { title: "Review" } },
    },
  });
  N.clearLastNotificationResponse = jest.fn();
  const cleanup = require("./src/services/alerts").listenSnooze();
  await Promise.resolve();
  expect(N.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({
      trigger: expect.objectContaining({ seconds: 600 }),
    }),
  );
  cleanup();
});
test("multiple times and planning reminders skip archived habits and disabled tasks", async () => {
  N.scheduleNotificationAsync.mockClear();
  const h = {
    id: "run",
    name: "Run",
    log: [],
    reminders: [{ time: "08:00" }, { time: "14:40", alarm: true }],
  };
  await schedule({
    alerts: true,
    taskAlerts: false,
    planning: true,
    tasks: [{ name: "Hidden", day: "2099-01-01", time: "10:00" }],
    habits: [h, { ...h, id: "old", name: "Old", archived: true }],
  });
  const calls = N.scheduleNotificationAsync.mock.calls.map(([v]) => v);
  const names = calls.map((v) => v.content.title);
  expect(names).toEqual(
    expect.arrayContaining(["Run", "Plan today", "Plan tomorrow"]),
  );
  expect(names).not.toContain("Old");
  expect(names).not.toContain("Hidden");
  expect(
    new Set(
      calls
        .filter((v) => v.content.title === "Run")
        .map((v) => v.trigger.date.getHours()),
    ),
  ).toEqual(new Set([8, 14]));
});
