import { selectDay, selectPlan } from "./selectTasks";

const today = "2026-12-15";
const early = { name: "Email", day: today, time: "08:00", star: false };
const starred = { name: "Review", day: today, time: "10:00", star: true };
const completed = { name: "Read", day: today, done: true, star: true };
const future = { name: "Submit", day: "2026-12-16", p: "work" };
const listTasks = [future, starred, completed, early];
const db = { projects: [{ id: "work", name: "Studio" }] };

test("Today sorts by time and prioritizes a starred open task without reordering the source", () => {
  const result = selectDay({ day: today, listTasks, start: 1 });
  expect(result.todo).toEqual([early, starred]);
  expect(result.done).toEqual([completed]);
  expect(result.next).toBe(starred);
  expect(listTasks).toEqual([future, starred, completed, early]);
});

test("Upcoming excludes completed and same-day tasks", () => {
  const { planned } = selectPlan({
    db,
    today,
    listTasks: [...listTasks, { ...future, done: true }],
    filter: "Upcoming",
    q: "",
  });
  expect(planned).toEqual([future]);
});

test("Search matches project names across filters", () => {
  const { planned } = selectPlan({
    db,
    today,
    listTasks,
    filter: "Completed",
    q: " STUDIO ",
  });
  expect(planned).toEqual([future]);
});
