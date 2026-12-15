import { shift, uid } from "../../domain/model";
import { isListTask } from "../tasks/selectors";
import { numeric } from "../habits/metrics";

function useEditorActions({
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
}) {
  const edit = (kind, item) =>
    show({
      kind,
      item:
        item ||
        {
          task: {
            name: "",
            p:
              db.projects.find((p) => p.id === filter) &&
              tab === "Plan" &&
              !timeline &&
              !q.trim()
                ? filter
                : "",
            day:
              tab === "Today" || (tab === "Plan" && timeline)
                ? day
                : tab === "Plan" && filter === "Inbox"
                  ? ""
                  : tab === "Plan" && filter === "Upcoming"
                    ? shift(today, 1)
                    : today,
            time: "",
            notes: "",
            remind: db.defaultAlert || "At time",
            done: false,
            star: false,
          },
          project: { name: "", c: db.projects.length % 6 },
          habit: {
            name: "",
            log: [],
            remind: db.defaultAlert || "At time",
            i: db.habits.length % 7,
          },
        }[kind],
    });
  const commit = (v, del = false, removeTasks = false) => {
    const id = v.id || uid();
    const k = sheet.kind + "s",
      o = {
        [k]: del
          ? db[k].filter((x) => x.id !== v.id)
          : v.id
            ? db[k].map((x) => (x.id === v.id ? v : x))
            : [...db[k], { ...v, id }],
      };
    if (del && k === "projects") {
      // Deleting project tasks must never delete notes or hidden timeline entries.
      o.tasks = db.tasks
        .filter((t) => !removeTasks || t.p !== v.id || !isListTask(t))
        .map((t) => (t.p === v.id ? { ...t, p: "" } : t));
      if (db.target && !o.tasks.some((t) => t.id === db.target)) o.target = "";
      choose("All");
    }
    if (del && k === "tasks" && db.target === v.id) o.target = "";
    patch(o);
    if (del)
      setUndo({
        tasks: db.tasks,
        projects: db.projects,
        habits: db.habits,
        target: db.target,
      });
    close();
    if (!del && k === "projects") {
      choose(id);
      navigate("Plan");
      return;
    }
    if (
      !del &&
      k === "tasks" &&
      tab === "Plan" &&
      !timeline &&
      !q.trim() &&
      isListTask(v) &&
      db.projects.some((p) => p.id === v.p) &&
      (v.p === filter || !v.id)
    ) {
      choose(v.p);
      return;
    }
    if (
      !del &&
      k === "tasks" &&
      (timeline || v.slot || (tab === "Plan" && filter === "Dates"))
    )
      return;
    if (k === "habits" && !del) {
      setCategory("All");
      if (
        (mode === "Measure" && !numeric(v)) ||
        (mode === "Tick" && numeric(v))
      )
        setMode("Week");
    }
    if (!del && k === "tasks") {
      if (!v.day) {
        navigate("Plan");
        choose("Inbox");
      } else if (tab === "Today" || !v.id) {
        navigate("Today");
        setDay(v.day);
      }
    }
  };
  return { edit, commit };
}
export { useEditorActions };
