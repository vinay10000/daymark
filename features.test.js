const { seed, shift, parse } = require("./src/domain/model");
const { finish, recordHabit } = require("./src/domain/logic");
const { widgetData, applyWidget } = require("./src/domain/activity");
test("month end returns to anchor, with no duplicate occurrences", () => {
  const task = {
    id: "a",
    name: "Report",
    p: "",
    time: "",
    notes: "",
    repeat: 1,
    cadence: "Monthly",
    day: "2028-01-31",
  };
  const tasks = finish([task], task, { done: true });
  expect(tasks[1].day).toBe("2028-02-29");
  expect(finish(tasks, tasks[1], { done: true })[2].day).toBe("2028-03-31");
  expect(finish(tasks, task, { done: true })).toHaveLength(2);
});
test("leap day repeat respects end date", () => {
  const task = {
    id: "a",
    repeat: 1,
    cadence: "Yearly",
    day: "2028-02-29",
    until: "2029-02-28",
  };
  const tasks = finish([task], task, { done: true });
  expect(tasks[1].day).toBe("2029-02-28");
  expect(finish(tasks, tasks[1], { done: true })).toHaveLength(2);
});
test.each([
  [1, 0],
  [0, 1],
  [6, 2],
])("week alignment and archived data, start %i", (start, index) => {
  const day = "2026-12-14";
  const h = recordHabit(
    {
      id: "a",
      i: 1,
      log: [],
      name: "Water",
      type: "Measure",
      goal: 8,
      unit: "glasses",
    },
    day,
    10,
    "note",
  );
  const db = {
    ...seed(),
    start,
    habits: [h, { ...h, id: "z", archived: true }],
    tasks: [
      { id: "t", day, name: "Work", time: "19:00", duration: 30 },
      { id: "x", day, name: "Note", slot: "Note" },
    ],
  };
  const data = JSON.parse(widgetData(db, day, false));
  expect(data.habits).toHaveLength(1);
  expect(data.habits[0].week[index]).toBe(10);
  expect(data.habits[0].cells[119 + index]).toBe(1);
  expect(data.plan).toHaveLength(1);
  expect(data.plan[0].title).toContain("19:00 – 19:30");
  const result = applyWidget(
    db,
    [{ seq: 12, id: "a", day, kind: "habits", value: 0 }],
    day,
  );
  expect(result.next.habits[0].log).toEqual([]);
  expect(result.next.habits[0].journal[day]).toBe("note");
});
test("invalid extra reminder times are rejected", () => {
  const db = {
    ...seed(),
    habits: [
      { id: "a", i: 0, name: "Run", log: [], reminders: [{ time: "30:70" }] },
    ],
  };
  expect(() => parse(JSON.stringify(db))).toThrow();
});
test("a missed yesterday breaks a widget streak before today is ticked", () => {
  const day = "2026-12-14";
  const db = {
    ...seed(),
    habits: [{ id: "h", i: 2, name: "Run", log: ["2026-12-11", "2026-12-12"] }],
  };
  const snapshot = JSON.parse(widgetData(db, day, false)).habits[0];
  expect(snapshot.streakOn).toBe(1);
  expect(snapshot.streakOff).toBe(0);
  expect(snapshot.weekdays).toEqual(["M", "T", "W", "T", "F", "S", "S"]);
  expect(snapshot.cells).toHaveLength(126);
});
test.each([0, 1, 6])(
  "widget streak after toggling a weekly goal matches the app with week start %i",
  (start) => {
    const { stats, startWeek } = require("./src/domain/logic");
    const day = shift(startWeek("2026-12-14", start), 4);
    for (const logged of [false, true]) {
      const h = {
        id: "w",
        i: 2,
        name: "Run",
        weekly: 2,
        log: [
          shift(day, -8),
          shift(day, -7),
          shift(day, -1),
          ...(logged ? [day] : []),
        ],
      };
      const snapshot = JSON.parse(
        widgetData({ ...seed(), habits: [h], start }, day, false),
      ).habits[0];
      expect(snapshot.streakOn).toBe(2);
      expect(snapshot.streakOff).toBe(1);
      expect(snapshot.streakOn).toBe(
        stats(recordHabit(h, day, 1), day, start).chain,
      );
      expect(snapshot.streakOff).toBe(
        stats(recordHabit(h, day, 0), day, start).chain,
      );
    }
  },
);
test("timeline widget keeps ranges, untimed names, and hides private rows", () => {
  const day = "2026-12-14";
  const db = {
    ...seed(),
    tasks: [
      { day, name: "Walk", id: "a", time: "23:45", duration: 30 },
      { day, id: "b", time: "", name: "Pack" },
    ],
  };
  const data = JSON.parse(widgetData(db, day, false));
  expect(data.plan[0]).toMatchObject({
    name: "Walk",
    time: "23:45",
    duration: 30,
  });
  expect(data.plan[0].title).toContain("23:45 – 00:15");
  expect(data.plan[1].time).toBe("");
  expect(JSON.parse(widgetData(db, day, true)).plan).toEqual([]);
});
