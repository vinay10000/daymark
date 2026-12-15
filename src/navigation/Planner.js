import React, { useState, useRef, useEffect } from "react";
import { listenSnooze } from "../services/alerts";
import { tabs } from "./tabs";
import { date, left, uid, fmt, clock } from "../domain/model";
import {
  useColorScheme,
  PanResponder,
  ScrollView,
  ActivityIndicator,
  View,
} from "react-native";
import { languages } from "../i18n/translations";
import { palette, Theme, grow, between, row } from "../ui/theme";
import { isListTask } from "../features/tasks/selectors";
import { playCue } from "../services/audio";
import { useWidgetEvents } from "../hooks/useWidgetEvents";
import { usePlannerClock } from "../hooks/usePlannerClock";
import { usePersistence } from "../hooks/usePersistence";
import { useReminders } from "../hooks/useReminders";
import { useAppLock } from "../features/security/useAppLock";
import { useRollover } from "../features/tasks/useRollover";
import { useEditorActions } from "../features/editor/useEditorActions";
import { touch } from "../services/feedback";
import { finish } from "../domain/logic";
import { useFocusTimer } from "../features/focus/useFocusTimer";
import { createTaskRenderer } from "../features/tasks/createTaskRenderer";
import { award } from "../domain/activity";
import { createBackupActions } from "../services/createBackupActions";
import { SafeAreaView } from "react-native-safe-area-context";
import { Art } from "../ui/Artwork";
import { T, I } from "../ui/Typography";
import { Pin } from "../features/security/Pin";
import { MotionProvider, Reveal, B } from "../ui/Motion";
import { StatusBar } from "expo-status-bar";
import { Icon, Chip } from "../ui/Controls";
import { TodayScreen } from "../screens/TodayScreen";
import { PlanScreen } from "../screens/PlanScreen";
import { FocusScreen } from "../screens/FocusScreen";
import { HabitsScreen } from "../screens/HabitsScreen";
import {
  Celebration,
  MotionConfetti,
  Perfect,
} from "../features/rewards/Celebration";
import { TabBar } from "./TabBar";
import { HabitSheets } from "./HabitSheets";
import { FilterSheet } from "./FilterSheet";
import { HabitViewSheets } from "./HabitViewSheets";
import { TaskSheets } from "./TaskSheets";
import { HabitInsightsSheets } from "./HabitInsightsSheets";
import { FocusSheets } from "./FocusSheets";
import { EditorSheet } from "./EditorSheet";
import { SettingsSheet } from "./SettingsSheet";
import { SessionScreen } from "../features/focus/SessionScreen";
import { environmentFor } from "../features/focus/Environment";
import { HomeLayoutSheet } from "../features/home/HomeLayoutSheet";
import { Tour } from "../features/onboarding/Tour";

function Planner({ initial }) {
  const [prize, celebrate] = useState(null);
  const [mode, setMode] = useState(initial.habitView || "Week"),
    [category, setCategory] = useState("All"),
    [burst, fire] = useState(0);
  const quickDrafts = useRef(new Map());
  const [perfect, setPerfect] = useState(false);
  const [widgetError, setWidgetError] = useState(false);

  useEffect(() => listenSnooze?.(), []);
  const [undo, setUndo] = useState(null);
  useEffect(() => {
    if (!undo) return;
    let id = setTimeout(() => setUndo(null), 7000);
    return () => clearTimeout(id);
  }, [undo]);
  const [minutesText, setMinutesText] = useState("");
  const [db, setDB] = useState(initial),
    [tab, go] = useState(tabs.includes(initial.open) ? initial.open : "Today"),
    [day, setDay] = useState(date()),
    [sheet, show] = useState(null),
    [filter, choose] = useState("Upcoming"),
    [q, search] = useState(""),
    [now, tick] = useState(Date.now()),
    [expanded, toggle] = useState(false),
    [failed, fail] = useState(false);
  const system = useColorScheme(),
    dark =
      db.theme === "Dark" ||
      (!["Dark", "Light"].includes(db.theme) && system === "dark");
  require("../domain/model").locale(languages[db.language] || "en-US");
  const theme = palette(dark, db),
    { ink, white, muted, soft, teal, paper, colors, line } = theme;
  const [tour, setTour] = useState(initial.first ? "new" : null);
  const scene = db.focusSky === 1 ? 1 : db.focusSky === 0 ? 0 : dark ? 1 : 0;
  const [immersive, setImmersive] = useState(
    !!initial.end && initial.end > Date.now(),
  );
  const [locked, lock] = useState(null),
    [timeline, switchPlan] = useState(
      initial.open === "Plan" && !!initial.openTimeline,
    );
  const today = date(new Date(now)),
    lastDay = useRef(today),
    scroll = useRef(),
    remaining = left(db, now),
    target = db.tasks.find((t) => t.id === db.target);
  const active = db.habits.filter((h) => !h.archived);
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 30 && Math.abs(g.dx) > 2 * Math.abs(g.dy),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) < 48) return;
      const names = ["Measure", "Tick", "Weekly"];
      const idx = names.indexOf(mode);
      setMode(
        names[
          Math.max(0, Math.min(2, (idx < 0 ? 2 : idx) + (g.dx < 0 ? 1 : -1)))
        ],
      );
    },
  });
  const visible = active.filter(
    (h) => category === "All" || h.category === category,
  );
  const listTasks = db.tasks.filter(isListTask);
  const feedback = (all = false) => {
    if (db.confetti !== false) fire(Date.now());
    playCue(db, all);
  };
  const checkPerfect = (tasks) => {
    const items = tasks.filter((t) => t.day === today && t.slot !== "Note");
    if (
      items.length &&
      items.every((t) => t.done) &&
      db.tasks.some((t) => t.day === today && !t.done && t.slot !== "Note")
    ) {
      setPerfect(true);
      feedback(true);
    }
  };
  const patch = (o) => {
      if (o.tasks || o.habits || o.projects) setUndo(null);
      setDB((prev) => ({ ...prev, ...o, rev: uid() }));
    },
    close = () => show(null);
  useWidgetEvents({ db, locked, setDB, setUndo, celebrate, setWidgetError });

  usePlannerClock({ tick, db, day, lastDay, setDay, today });

  usePersistence({ db, fail, today, dark, setWidgetError, locked });

  useReminders({ db, patch, today });

  useAppLock({ lock });

  useRollover({ db, today, patch });
  const navigate = (t) => {
    if (t === "Today") setDay(today);
    go(t);
    switchPlan(false);
    search("");
    toggle(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const { edit, commit } = useEditorActions({
    show,
    db,
    filter,
    tab,
    timeline,
    q,
    day,
    today,
    sheet,
    choose,
    patch,
    setUndo,
    close,
    navigate,
    setCategory,
    mode,
    setMode,
    setDay,
  });
  const updateTask = (t, o) => {
    touch();
    const tasks = finish(db.tasks, t, o);
    if (o.done) checkPerfect(tasks);
    patch({ tasks });
  };
  const { focus, reset, toggleTimer } = useFocusTimer({
    db,
    remaining,
    patch,
    setImmersive,
    tick,
    navigate,
  });
  const sessions = db.sessions.filter((d) => d === today).length;
  const { taskRow } = createTaskRenderer({
    db,
    line,
    updateTask,
    edit,
    muted,
    ink,
    teal,
    colors,
    tab,
    show,
    focus,
  });

  const habitsDone = active.filter((h) => h.log.includes(today)).length;
  const h = db.habits.find((h) => h.id === sheet?.id),
    selected = db.tasks.find((t) => t.id === sheet?.id);
  const logDay = (h, d) => show({ kind: "log", id: h.id, d });
  const saveLog = (value) => {
    const reward = award(
      db.habits.find((x) => x.id === value.id),
      value,
      today,
      db.start,
    );
    value = reward.habit;
    if (reward.prize) celebrate(reward.prize);
    if (
      value.log.includes(today) &&
      !active.find((x) => x.id === value.id)?.log.includes(today)
    )
      feedback(active.every((x) => x.id === value.id || x.log.includes(today)));
    patch({ habits: db.habits.map((x) => (x.id === value.id ? value : x)) });
    close();
  };
  const { exportDB, restore } = createBackupActions({
    today,
    db,
    setUndo,
    quickDrafts,
    setDB,
    close,
    choose,
    navigate,
  });
  if (locked !== false)
    return (
      <Theme.Provider value={theme}>
        <SafeAreaView
          style={{
            ...grow,
            backgroundColor: paper,
            padding: 26,
            justifyContent: "center",
            gap: 20,
          }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              gap: 15,
            }}
          >
            <Art i={12} size={48} />
            <T display b s={32}>
              Daymark
            </T>
            {locked ? (
              <Pin locked done={() => lock(false)} />
            ) : (
              <ActivityIndicator />
            )}
          </ScrollView>
        </SafeAreaView>
      </Theme.Provider>
    );
  return (
    <MotionProvider>
      <Theme.Provider value={theme}>
        <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
          <StatusBar style={dark ? "light" : "dark"} />
          {failed && (
            <T c={dark ? "#FFA18F" : "#AB3B2B"}>
              Storage failed. Export your data in settings.
            </T>
          )}
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 35,
              gap: 20,
              maxWidth: 650,
              width: "100%",
              alignSelf: "center",
            }}
          >
            <View style={between}>
              <View style={{ ...grow, gap: 2 }}>
                <T
                  display
                  b
                  accessibilityRole="header"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  s={37}
                >
                  {tab === "Today" && day !== today ? "Schedule" : tab}
                </T>
                <T c={muted} s={14}>
                  {fmt(tab === "Today" ? day : today)}
                </T>
              </View>
              {tab === "Plan" && !timeline && (
                <Icon
                  n="folder-plus"
                  label="New project"
                  on={() => edit("project")}
                />
              )}
              {tab === "Today" && (
                <Icon
                  n="sliders"
                  label="Customize Today"
                  on={() => show({ kind: "homeLayout" })}
                />
              )}
              <Icon
                n="settings"
                label="Settings"
                on={() => show({ kind: "settings" })}
              />
            </View>
            <Reveal key={tab} style={{ gap: 16 }}>
              {tab === "Today" && (
                <TodayScreen
                  {...{
                    listTasks,
                    day,
                    db,
                    setDay,
                    today,
                    dark,
                    edit,
                    focus,
                    taskRow,
                    toggle,
                    expanded,
                    navigate,
                    habitsDone,
                    active,
                  }}
                />
              )}
              {tab === "Plan" && (
                <PlanScreen
                  {...{
                    listTasks,
                    db,
                    filter,
                    q,
                    today,
                    timeline,
                    switchPlan,
                    patch,
                    day,
                    setDay,
                    edit,
                    show,
                    updateTask,
                    search,
                    taskRow,
                    quickDrafts,
                  }}
                />
              )}
              {tab === "Focus" && (
                <FocusScreen
                  previewActive={!immersive}
                  {...{
                    db,
                    setImmersive,
                    toggleTimer,
                    scene,
                    remaining,
                    patch,
                    target,
                    show,
                    reset,
                    setMinutesText,
                    sessions,
                    updateTask,
                  }}
                />
              )}
              {tab === "Habits" && (
                <HabitsScreen
                  {...{
                    habitsDone,
                    active,
                    mode,
                    show,
                    category,
                    setCategory,
                    swipe,
                    db,
                    visible,
                    today,
                    saveLog,
                    logDay,
                    edit,
                  }}
                />
              )}
            </Reveal>
          </ScrollView>
          {prize && !sheet && (
            <Celebration prize={prize} close={() => celebrate(null)} />
          )}
          {widgetError && <T>Widget update failed. Reopen Daymark to retry.</T>}
          {undo && (
            <View style={{ ...between, padding: 13, backgroundColor: soft }}>
              <T>Deleted</T>
              <Chip
                name="Undo"
                active
                on={() => {
                  patch(undo);
                  setUndo(null);
                }}
              />
            </View>
          )}
          {tab !== "Focus" && !!db.end && (
            <B
              on={() => {
                navigate("Focus");
                setImmersive(true);
              }}
              style={{
                ...row,
                backgroundColor: ink,
                padding: 14,
                paddingHorizontal: 22,
              }}
            >
              <I n="clock" s={18} c={white} />
              <T b c={white} numberOfLines={1} style={grow}>
                {target?.name || "Focusing"}
              </T>
              <T b c={white}>
                {clock(remaining)}
              </T>
            </B>
          )}
          <TabBar {...{ tab, edit, navigate }} />
          {!!burst && <MotionConfetti key={burst} />}
          {perfect && !sheet && !prize && (
            <Perfect
              {...{ db, today }}
              close={() => setPerfect(false)}
              edit={() => {
                setPerfect(false);
                navigate("Plan");
                setDay(today);
                switchPlan(true);
              }}
            />
          )}
          <HabitSheets
            {...{ sheet, h, close, logDay, today, show, edit, saveLog }}
          />

          <FilterSheet {...{ sheet, close, filter, choose, db, show }} />

          <HabitViewSheets
            {...{
              sheet,
              close,
              mode,
              setMode,
              active,
              category,
              setCategory,
              show,
              db,
              patch,
            }}
          />

          <TaskSheets
            {...{
              sheet,
              close,
              listTasks,
              patch,
              db,
              selected,
              updateTask,
              edit,
            }}
          />

          <HabitInsightsSheets
            {...{ sheet, h, saveLog, close, db, active, today, logDay, edit }}
          />

          <FocusSheets
            {...{
              sheet,
              close,
              minutesText,
              setMinutesText,
              reset,
              listTasks,
              db,
              patch,
            }}
          />

          <EditorSheet {...{ sheet, patch, db, close, commit }} />

          {sheet?.kind === "homeLayout" && (
            <HomeLayoutSheet
              layout={db.homeLayout}
              close={close}
              save={(homeLayout) => patch({ homeLayout })}
            />
          )}
          <SettingsSheet
            {...{ sheet, close, show, db, patch, setTour, exportDB, restore }}
          />
          {immersive && (
            <SessionScreen
              running={!!db.end}
              remaining={remaining}
              total={db.minutes * 60}
              scene={scene}
              effect={environmentFor(db, scene)}
              endSession={() => {
                reset();
                setImmersive(false);
              }}
              music={!!db.focusMusic}
              toggleMusic={() => patch({ focusMusic: !db.focusMusic })}
              toggleTimer={toggleTimer}
              minimize={() => setImmersive(false)}
            />
          )}
          {tour && (
            <Tour
              replay={tour === "replay"}
              patch={patch}
              finish={() => {
                if (tour === "new") patch({ first: false });
                setTour(null);
              }}
            />
          )}
        </SafeAreaView>
      </Theme.Provider>
    </MotionProvider>
  );
}

export { Planner };
