import { stats, recordHabit, finish, gaps, move, startWeek } from "./src/domain/logic";

test("weekly goals carry a streak through rest days", () => {
  let h = { log: [], goal: 5, weekly: 2, type: "Measure" };
  for (let day of ["2026-01-05", "2026-01-07", "2026-01-12", "2026-01-13"])
    h = recordHabit(h, day, 5);
  expect(stats(h, "2026-01-16")).toMatchObject({
    chain: 2,
    longest: 2,
    total: 20,
  });
  expect(stats(h, "2026-01-26").chain).toBe(0);
  expect(startWeek("2026-01-12", 0)).toBe("2026-01-11");
});
test("journal, skipped days and slips", () => {
  let h = { log: [], type: "Quit" };
  h = recordHabit(h, "2026-01-03", 1, "Good day");
  h = recordHabit(h, "2026-01-04", 0, "Away", true);
  h = recordHabit(h, "2026-01-05", 1);
  expect(stats(h, "2026-01-05").chain).toBe(2);
  h = recordHabit(h, "2026-01-06", -1);
  expect(stats(h, "2026-01-06").chain).toBe(0);
  expect(h.journal["2026-01-03"]).toBe("Good day");
});
test("repeats stop at end date and child completion resets", () => {
  let t = {
    id: "t",
    repeat: 14,
    day: "2026-02-21",
    until: "2026-03-07",
    subs: [{ name: "call", done: false }],
  };
  let list = finish([t], t, { done: true });
  expect(list[0].subs[0].done).toBe(true);
  expect(list[1].day).toBe("2026-03-07");
  expect(list[1].subs[0].done).toBe(false);
  expect(finish(list, t, { done: true })).toHaveLength(2);
  expect(finish(list, list[1], { done: true })).toHaveLength(2);
  expect(move(list, "t", 1)[1].id).toBe("t");
});
test("overlapping events never create spurious gaps", () => {
  expect(
    gaps(
      [
        { at: 400, duration: 140 },
        { at: 480, duration: 30 },
        { at: 600, duration: 120 },
      ],
      420,
      660,
    ),
  ).toEqual([{ at: 540, duration: 60, gap: true }]);
});
