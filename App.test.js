import React from "react";
import {
  within,
  render,
  fireEvent,
  screen,
  act,
} from "@testing-library/react-native";
import { seed } from "./fixtures.testdata";
import App from "./App";
import { date, parse, shift, streak, left, clock } from "./src/domain/model";
import AsyncStorage from "@react-native-async-storage/async-storage";
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-font", () => ({ useFonts: () => [true] }));
jest.mock("@expo/vector-icons/Feather", () =>
  Object.assign(() => null, { font: {} }),
);
jest.mock("./src/services/alerts", () => ({
  schedule: async () => {},
  requestAlerts: async () => true,
}));
jest.mock("expo-haptics", () => ({ selectionAsync: async () => {} }));
jest.mock("@react-native-community/datetimepicker", () => () => null);
jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default,
);
const press = async (text) => fireEvent.press(screen.getByText(text));
const tap = async (name) => fireEvent.press(screen.getByLabelText(name));
import { AccessibilityInfo } from "react-native";
beforeEach(async () => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
  await AsyncStorage.clear();
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(seed(date())));
});
test("backup round trip and malformed date rejection", () => {
  let a = seed("2026-01-01");
  expect(parse(JSON.stringify(a))).toEqual(a);
  a.tasks[0].day = "2026-02-30";
  expect(() => parse(JSON.stringify(a))).toThrow();
});
test("streak over year boundary and elapsed timer", () => {
  expect(shift("2026-01-01", -1)).toBe("2025-12-31");
  expect(streak({ log: ["2025-12-31", "2026-01-01"] }, "2026-01-02")).toBe(2);
  expect(clock(left({ end: 5000 }, 2700))).toBe("00:03");
  expect(left({ end: 5000 }, 9000)).toBe(0);
});
test("create task, complete, reopen, search and persist", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await tap("Add task");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Phone demo");
  await press("Create task");
  await tap("Complete Phone demo");
  await press("Completed · 2");
  await tap("Reopen Phone demo");
  await press("Plan");
  await fireEvent.changeText(
    screen.getByPlaceholderText("Search all tasks and notes"),
    "phone demo",
  );
  expect(screen.getByText("Phone demo")).toBeTruthy();
  expect(
    JSON.parse(await AsyncStorage.getItem("daymark-v1")).tasks.at(-1).done,
  ).toBe(false);
});
test("habits and focus controls", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Habits");
  await tap("Log Walk outside");
  expect(screen.getByText("2 / 3")).toBeTruthy();
  await press("Focus");
  await press("5m");
  await press("Start session");
  await tap("Turn music on");
  await tap("Turn music off");
  await tap("Pause");
  await tap("Minimize timer");
  await tap("Reset timer");
  expect(screen.getByText("05:00")).toBeTruthy();
  await tap("Settings");
  await press("Backup");
  expect(screen.getByText("Export JSON backup")).toBeTruthy();
});

test("edit project, add habit and use a custom timer", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("New project");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Studio");
  await press("Create project");
  expect(screen.getByText("Studio")).toBeTruthy();
  await tap("Edit project");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Studio A");
  await press("Save changes");
  expect(screen.getByText("Studio A")).toBeTruthy();
  await press("Habits");
  await tap("Add habit");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Practice piano");
  await press("Create habit");
  await tap("Log Practice piano");
  await press("Focus");
  await press("Custom");
  await fireEvent.changeText(screen.getByLabelText("Minutes"), "37");
  await press("Set minutes");
  expect(screen.getByText("37:00")).toBeTruthy();
});
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => {}),
}));
jest.mock("expo-local-authentication", () => ({}));
jest.mock("react-native-view-shot", () => ({}));
jest.mock("expo-calendar", () => ({}));
test("welcome, system theming and timeline", async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(seed(date())));
  await AsyncStorage.clear();
  await render(<App />);
  await screen.findByText("Welcome to Daymark");
  await tap("Change appearance");
  await press("Continue");
  await press("Continue");
  await press("Continue");
  await press("Start fresh");
  await press("Plan");
  await press("Timeline");
  expect(screen.getByLabelText("Wake up")).toBeTruthy();
  await tap("Settings");
  await press("Appearance");
  await press("Dark");
  await press("Light");
  await press("System");
  await tap("Back to settings");
  await press("About");
  await press("Replay welcome tour");
  expect(screen.getByText("Welcome to Daymark")).toBeTruthy();
});
test("measurable habit, manual entry, history, and grid", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Habits");
  await tap("Add habit");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Read");
  await fireEvent.press(
    within(screen.getByTestId("sheet-New habit")).getByText("Measure"),
  );
  await fireEvent.changeText(screen.getByDisplayValue("1"), "10");
  await fireEvent.changeText(
    screen.getByPlaceholderText("pages, km…"),
    "pages",
  );
  await press("Create habit");
  await tap("Log Read");
  await fireEvent.changeText(screen.getByLabelText("Amount"), "11");
  await fireEvent.changeText(
    screen.getByPlaceholderText("Journal entry"),
    "Chapter two",
  );
  await press("Save entry");
  await tap("Habit views");
  await press("Grid");
  await press("Read");
  expect(screen.getByText("Chapter two")).toBeTruthy();
  expect(screen.getByText("11 pages logged")).toBeTruthy();
});
test("one-tap gap assignment and persisted setting", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await press("Timeline");
  await fireEvent.press(screen.getAllByText("Free time")[0]);
  await press("Book a haircut");
  let stored = JSON.parse(await AsyncStorage.getItem("daymark-v1"));
  expect(stored.tasks.find((x) => x.name === "Book a haircut").time).toBe(
    "07:00",
  );
});
test("backup validates extended habit and task data", () => {
  const db = seed("2026-01-01");
  db.tasks[0].subs = [{ name: "One step", done: false }];
  db.habits[0].journal = { "2026-01-01": "done" };
  expect(parse(JSON.stringify(db))).toEqual(db);
  db.habits[0].values = { "2026-01-01": "invalid" };
  expect(() => parse(JSON.stringify(db))).toThrow();
});
test("new users have empty Insights and see live records after a check-in", async () => {
  await AsyncStorage.clear();
  await render(<App />);
  await screen.findByText("Welcome to Daymark");
  await press("Skip");
  await press("Habits");
  await press("Insights");
  await press("14d");
  await press("30d");
  await tap("Inspect " + date());
  expect(screen.getByText("Last 365 days")).toBeTruthy();
  expect(screen.getByText(/0 active days/)).toBeTruthy();
  await tap("Close");
  await tap("Add habit");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Sketch");
  await press("Create habit");
  await tap("Log Sketch");
  expect(screen.getByText("1-day streak!")).toBeTruthy();
  await tap("Dismiss milestone");
  await press("Insights");
  expect(screen.getByText(/1 active day/)).toBeTruthy();
}, 15000);
jest.mock("expo-audio", () => ({
  createAudioPlayer: () => ({ play: jest.fn(), remove: jest.fn() }),
}));
test("measure panel updates and archive restore keeps values", async () => {
  let db = seed(date());
  Object.assign(db.habits[0], {
    type: "Measure",
    goal: 8,
    unit: "glasses",
    log: [],
    sample: false,
  });
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(db));
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Habits");
  await tap("Habit views");
  await press("Measure");
  await press("+1");
  expect(
    JSON.parse(await AsyncStorage.getItem("daymark-v1")).habits[0].values[
      date()
    ],
  ).toEqual(1);
  await tap("Habit actions");
  await press("Edit habit");
  await press("Archive habit");
  await tap("Habit views");
  await press("Archived habits");
  await press("Restore");
  const h = JSON.parse(await AsyncStorage.getItem("daymark-v1")).habits[0];
  expect(h.archived).toBe(false);
  expect(h.values[date()]).toBe(1);
});
test("date grouping and inline subtasks", async () => {
  let db = seed(date());
  db.tasks[0].subs = [{ name: "First action", done: false }];
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(db));
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("Filter tasks");
  await press("Dates");
  await tap("First action");
  expect(
    JSON.parse(await AsyncStorage.getItem("daymark-v1")).tasks[0].done,
  ).toBe(true);
  await press("Lists");
  await tap("Later");
  await tap("Earlier");
});
test("timeline-only notes stay out of task lists", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await press("Timeline");
  await press("Plan a slot");
  await press("Note");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Lunch note");
  await press("Create task");
  expect(screen.getByText("Lunch note")).toBeTruthy();
  await press("Tasks");
  await tap("Filter tasks");
  await press("All");
  expect(screen.queryByText("Lunch note")).toBeNull();
});
test("habit views and settings sections open", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Habits");
  await tap("Habit views");
  await press("Tick");
  await tap("Habit views");
  await press("Weekly");
  await tap("Settings");
  for (const name of [
    "Daily reminders",
    "Celebrations",
    "Alarms",
    "Archived habits",
    "About",
  ]) {
    await press(name);
    await tap("Back to settings");
  }
  await press("Appearance");
  await press("Language");
  expect(screen.getByText("हिन्दी")).toBeTruthy();
});

test("advanced task details stay folded and retain edits", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await tap("Add task");
  expect(screen.queryByText("Monthly")).toBeNull();
  expect(
    within(screen.getByTestId("sheet-New task")).queryByText("High"),
  ).toBeNull();
  await fireEvent.changeText(screen.getByLabelText("Name"), "Write");
  await press("Project & priority");
  await fireEvent.press(
    within(screen.getByTestId("sheet-New task")).getByText("High"),
  );
  await press("Project & priority");
  await press("Subtasks");
  await fireEvent.changeText(
    screen.getByPlaceholderText("Break it into steps"),
    "Intro",
  );
  await press("Subtasks");
  await press("Repeat");
  await press("Monthly");
  await press("Create task");
  const t = JSON.parse(await AsyncStorage.getItem("daymark-v1")).tasks.at(-1);
  expect(t.priority).toBe("High");
  expect(t.cadence).toBe("Monthly");
  expect(t.subs[0].name).toBe("Intro");
});
test("clean habit editor and retained customization", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Habits");
  expect(screen.queryByText("Tick")).toBeNull();
  await tap("Add habit");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Sleep");
  expect(screen.queryByText("Fitness")).toBeNull();
  await press("Category & purpose");
  await press("Fitness");
  await press("Category & purpose");
  await press("Frequency");
  await press("Weekly goal");
  await press("Icon & color");
  await tap("Habit color 3");
  await press("Icons and emojis");
  await fireEvent.press(screen.getAllByLabelText("heart").at(-1));
  await press("Schedule & reminders");
  expect(screen.getByText("+ Add reminder")).toBeTruthy();
  await press("Create habit");
  const h = JSON.parse(await AsyncStorage.getItem("daymark-v1")).habits.at(-1);
  expect(h.category).toBe("Fitness");
  expect(h.weekly).toBe(3);
  expect(h.color).toBe(2);
  expect(h.icon).toBe("heart");
});

test("timeline menu, quick entry and calendar dates stay accessible", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await press("Timeline");
  expect(screen.queryByText("Copy day")).toBeNull();
  await tap("Timeline options");
  expect(screen.getByText("Copy day")).toBeTruthy();
  await tap("Close");
  await press("Tasks");
  await tap("Filter tasks");
  await press("Dates");
  await tap("Add on " + date());
  await fireEvent.changeText(
    screen.getByLabelText("Quick task " + date()),
    "Brunch",
  );
  await tap("Save quick task");
  expect(screen.getByText("Brunch")).toBeTruthy();
});
test("motion enabled and reduced motion both allow tab transitions", async () => {
  AccessibilityInfo.isReduceMotionEnabled.mockResolvedValue(false);
  jest.useFakeTimers();
  try {
    await render(<App />);
    await screen.findByText("My tasks");
    await press("Plan");
    await press("Timeline");
    await act(async () => {
      jest.advanceTimersByTime(450);
    });
    expect(screen.getByLabelText("Wake up")).toBeTruthy();
    await press("Habits");
    await tap("Log Walk outside");
    await act(async () => {
      jest.advanceTimersByTime(1800);
    });
    expect(screen.getByText("2 / 3")).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});
async function makeProject(name) {
  await tap("New project");
  await fireEvent.changeText(screen.getByLabelText("Name"), name);
  await press("Create project");
}
async function savedPlanner() {
  return parse(await AsyncStorage.getItem("daymark-v1"));
}
test("project creation clears search and opens the saved list, both add paths stay in it", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await fireEvent.changeText(screen.getByLabelText("Find a task"), "groceries");
  await makeProject("Launch");
  const project = (await savedPlanner()).projects.at(-1);
  expect(project.name).toBe("Launch");
  expect(screen.getByLabelText("Find a task").props.value).toBe("");
  expect(screen.getByLabelText("Edit project")).toBeTruthy();
  expect(screen.queryByText("Pick up groceries")).toBeNull();
  await press("+ Add task");
  await fireEvent.changeText(
    screen.getByLabelText("Quick task " + date()),
    "Quick brief",
  );
  await tap("Save quick task");
  await tap("Add task");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Write pitch");
  await press("Create task");
  expect(screen.getByLabelText("Edit project")).toBeTruthy();
  expect(screen.getByText("Quick brief")).toBeTruthy();
  expect(screen.getByText("Write pitch")).toBeTruthy();
  const db = await savedPlanner();
  expect(db.tasks.filter((t) => t.p === project.id).map((t) => t.name)).toEqual(
    ["Quick brief", "Write pitch"],
  );
  await screen.unmount();
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Launch"),
  );
  expect(screen.getByText("Write pitch")).toBeTruthy();
}, 15000);
test("project quick drafts do not get attached to a different list", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Work"),
  );
  await press("+ Add task");
  await fireEvent.changeText(
    screen.getByLabelText("Quick task " + date()),
    "Work only",
  );
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Personal"),
  );
  expect(screen.queryByDisplayValue("Work only")).toBeNull();
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Work"),
  );
  expect(screen.getByDisplayValue("Work only")).toBeTruthy();
});
test("timeline creation uses the selected date without inheriting a hidden project", async () => {
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Work"),
  );
  await press("Timeline");
  await tap("Next day");
  await tap("Add task");
  await fireEvent.changeText(screen.getByLabelText("Name"), "Independent");
  await press("Create task");
  expect((await savedPlanner()).tasks.at(-1)).toMatchObject({
    day: shift(date(), 1),
    p: "",
  });
});
test("deleting a project with tasks keeps hidden notes and clears orphaned focus", async () => {
  const db = seed(date());
  db.target = db.tasks[0].id;
  db.tasks.push({
    ...db.tasks[0],
    id: "note1",
    slot: "Note",
    name: "Meeting notes",
  });
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(db));
  await render(<App />);
  await screen.findByText("My tasks");
  await press("Plan");
  await tap("Filter tasks");
  await fireEvent.press(
    within(screen.getByTestId("sheet-Task lists")).getByText("Work"),
  );
  await tap("Edit project");
  const alert = jest
    .spyOn(require("react-native").Alert, "alert")
    .mockImplementation(() => {});
  try {
    await press("Delete project");
    const actions = alert.mock.calls.at(-1)[2];
    await act(async () =>
      actions.find((x) => x.text === "Delete tasks").onPress(),
    );
    const after = await savedPlanner();
    expect(after.tasks.find((x) => x.id === "note1")).toMatchObject({
      p: "",
      slot: "Note",
    });
    expect(after.target).toBe("");
    expect(after.tasks.some((t) => t.id === db.target)).toBe(false);
    await press("Undo");
    expect((await savedPlanner()).target).toBe(db.target);
  } finally {
    alert.mockRestore();
  }
});
async function setup(data) {
  await AsyncStorage.setItem("daymark-v1", JSON.stringify(data));
  await render(<App />);
  await screen.findByText("My tasks");
}
async function readDB() {
  return JSON.parse(await AsyncStorage.getItem("daymark-v1"));
}
test("duplicate checklist completion", async () => {
  const db = seed(date());
  db.tasks[0].subs = [
    { name: "Call", done: true },
    { name: "Call", done: false },
  ];
  await setup(db);
  await fireEvent.press(screen.getAllByText("Sketch the launch screen").at(-1));
  await press("Subtasks");
  await fireEvent.changeText(
    screen.getByPlaceholderText("Break it into steps"),
    "Call\nCall\nNext",
  );
  await press("Save changes");
  expect((await readDB()).tasks[0].subs.map((s) => s.done)).toEqual([
    true,
    false,
    false,
  ]);
});
test("journal skip", async () => {
  const db = seed(date());
  Object.assign(db.habits[2], { type: "Check", skips: [date()] });
  await setup(db);
  await press("Habits");
  await press("Walk outside");
  await press("Log & notes");
  await fireEvent.changeText(
    screen.getByPlaceholderText("Journal entry"),
    "Rest",
  );
  await press("Save note");
  const h = (await readDB()).habits[2];
  expect(h.journal[date()]).toBe("Rest");
  expect(h.skips).toEqual([date()]);
});
test("goal edit", async () => {
  const db = seed(date());
  Object.assign(db.habits[0], {
    type: "Measure",
    goal: 8,
    unit: "glasses",
    log: [date()],
    values: { [date()]: 8 },
  });
  await setup(db);
  await press("Habits");
  await press("Drink water");
  await press("Edit habit");
  await fireEvent.changeText(screen.getByDisplayValue("8"), "10");
  await press("Save changes");
  const h = (await readDB()).habits[0];
  expect(h.goal).toBe(10);
  expect(h.log).not.toContain(date());
  expect(h.values[date()]).toBe(8);
});

test("task shortcuts open the countdown", async () => {
  await setup(seed(date()));
  await tap("Focus on Sketch the launch screen");
  await tap("Pause");
  await tap("Resume");
  await tap("Minimize timer");
  expect((await readDB()).end).toBeGreaterThan(0);
});
test("PIN keypad unlocks without opening the system keyboard", async () => {
  const secure = require("expo-secure-store");

  secure.getItemAsync.mockResolvedValue("4123");
  try {
    await render(<App />);
    await screen.findByLabelText("0 of 4 PIN digits entered");
    for (const key of ["5", "Delete PIN digit", "4", "1", "2", "3"])
      await tap(key);
    await press("Unlock");
    await screen.findByText("My tasks");
  } finally {
    secure.getItemAsync.mockResolvedValue(null);
  }
});

test("set and confirm PIN from Settings", async () => {
  await setup(seed(date()));
  await tap("Settings");
  await press("App lock");
  await press("Set up app lock");
  for (let i = 0; i < 2; i++) {
    for (const digit of ["0", "2", "6", "8"]) await tap(digit);
    await press("Confirm PIN");
  }
  expect(require("expo-secure-store").setItemAsync).toHaveBeenCalledWith(
    "daymark.pin",
    "0268",
  );
  expect(screen.getByText("Turn off app lock")).toBeTruthy();
});

test("Today layout can be reordered, hidden, saved and restored", async () => {
  await setup(seed(date()));
  await tap("Customize Today");
  await tap("Move Daily habits up");
  await tap("Hide My tasks");
  await press("Save layout");
  expect(screen.queryByText("My tasks")).toBeNull();
  expect((await readDB()).homeLayout).toEqual({
    order: ["week", "next", "habits", "tasks"],
    hidden: ["tasks"],
  });
  await screen.unmount();
  await render(<App />);
  await screen.findByText("Daily habits");
  expect(screen.queryByText("My tasks")).toBeNull();
  await tap("Customize Today");
  await press("Restore default layout");
  await press("Save layout");
  expect(screen.getByText("My tasks")).toBeTruthy();
});

test("Focus artwork cannot occupy layout space or intercept controls", async () => {
  await setup(seed(date()));
  await press("Focus");
  await press("Scenery");
  await tap("Rain");
  expect((await readDB()).focusEffect).toBe("Rain");
  await press("Start session");
  const background = within(screen.getByTestId("active-session")).getByTestId(
    "focus-environment",
  );
  expect(background).toHaveStyle({ position: "absolute", top: 0, bottom: 0 });
  expect(background.props.pointerEvents).toBe("none");
  await fireEvent(background, "layout", {
    nativeEvent: { layout: { width: 360, height: 720 } },
  });
  expect(screen.queryByTestId("weather-Rain")).toBeNull();
  await tap("Pause");
  expect(screen.getByLabelText("Resume")).toBeVisible();
  await tap("Resume");
  const alert = jest
    .spyOn(require("react-native").Alert, "alert")
    .mockImplementation(() => {});
  try {
    const count = (await readDB()).sessions.length;
    await tap("End session");
    expect((await readDB()).end).toBeGreaterThan(0);
    await act(async () => alert.mock.calls.at(-1)[2][1].onPress());
    expect((await readDB()).end).toBe(0);
    expect((await readDB()).sessions).toHaveLength(count);
    expect(screen.getByText("Start session")).toBeTruthy();
  } finally {
    alert.mockRestore();
  }
});

test("About links to public privacy and help pages without creating an install identifier", async () => {
  const link = jest
    .spyOn(require("react-native").Linking, "openURL")
    .mockResolvedValue(true);
  try {
    await AsyncStorage.setItem("daymark-install", "legacy");
    await setup(seed(date()));
    await tap("Settings");
    await press("About");
    await press("Privacy policy");
    await press("Help and support");
    expect(link.mock.calls).toEqual([
      ["https://vinay10000.github.io/daymark/privacy/"],
      ["https://vinay10000.github.io/daymark/support/"],
    ]);
    expect(await AsyncStorage.getItem("daymark-install")).toBeNull();
  } finally {
    link.mockRestore();
  }
});
