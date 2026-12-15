const { seed, shift } = require("./src/domain/model");
const { report, award, applyWidget, widgetData } = require("./src/domain/activity");
const { recordHabit } = require("./src/domain/logic");
test("a clean install contains no generated activity", () => {
  let db = seed();
  expect([db.tasks, db.habits, db.projects, db.sessions]).toEqual([
    [],
    [],
    [],
    [],
  ]);
  expect(report([], "2026-12-14").year.rate).toBeNull();
});
test("exactly 365 dates, month comparison, partial progress, and skips", () => {
  const d = "2024-03-01";
  let h = { created: "2024-02-01", log: [], goal: 10, type: "Measure" };
  h = recordHabit(h, "2024-02-01", 10);
  h = recordHabit(h, "2024-02-29", 0, "", true);
  h = recordHabit(h, d, 4);
  for (let w of [0, 1, 6]) {
    let r = report([h], d, w),
      cells = r.columns.flatMap((x) => x.cells).filter(Boolean);
    expect(cells).toHaveLength(365);
    expect(cells[0].d).toBe(shift(d, -364));
    expect(cells.at(-2).n).toBe(0);
    expect(cells.at(-1).level).toBe(2);
    expect(r.previous.rate).toBe(100);
    expect(r.now.rate).toBe(0);
    expect(r.peak.d).toBe("2024-02-01");
  }
});
test("a new record unlocks once, including weekly goals", () => {
  let h = { log: ["2026-12-14", "2026-12-15"], name: "Practice" },
    d = "2026-12-16";
  let r = award(h, recordHabit(h, d, 1), d);
  expect(r.prize.hit).toBe(3);
  expect(award(recordHabit(r.habit, d, 0), r.habit, d).prize).toBeUndefined();
  h.weekly = 3;
  expect(award(h, recordHabit(h, d, 1), d).prize.unit).toBe("week");
});
test("widget queue supports repeat tasks and numeric logging without duplicate processing", () => {
  const day = "2026-12-14",
    db = {
      ...seed(),
      tasks: [{ name: "Run", id: "1", day, repeat: 1 }],
      habits: [{ id: "2", log: [], name: "Read", goal: 2, type: "Measure" }],
    };
  const events = [
    { seq: 1, kind: "plan", id: "1", done: true, day },
    { seq: 2, kind: "habits", id: "2", value: 2, day },
  ];
  const first = applyWidget(db, events, day);
  expect(first.next.tasks).toHaveLength(2);
  expect(first.prize.hit).toBe(1);
  expect(applyWidget(first.next, events, day).next).toBe(first.next);
  expect(JSON.parse(widgetData(first.next, day, true)).habits).toEqual([]);
  expect(JSON.parse(widgetData(first.next, day, false)).habits[0].value).toBe(
    2,
  );
});
