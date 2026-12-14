let language = "en-US";
const pad = (n) => String(n).padStart(2, "0");
const date = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const shift = (s, n) => {
  let d = new Date(s + "T12:00:00");
  d.setDate(d.getDate() + n);
  return date(d);
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const fmt = (s, o = { weekday: "long", month: "long", day: "numeric" }) =>
  new Date(s + "T12:00:00").toLocaleDateString(language, o);
const clock = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
const left = (d, now) =>
  d.end ? Math.max(0, Math.ceil((d.end - now) / 1000)) : d.left;
const streak = (h, t) => {
  let d = h.log.includes(t) ? t : shift(t, -1),
    n = 0;
  while (h.log.includes(d)) {
    n++;
    d = shift(d, -1);
  }
  return n;
};
const order = (a, b) =>
  (a.time || "99").localeCompare(b.time || "99") ||
  Number(b.star) - Number(a.star);
function seed() {
  return {
    projects: [],
    habits: [],
    tasks: [],
    sessions: [],
    minutes: 25,
    left: 1500,
    end: 0,
    target: "",
  };
}
function parse(raw) {
  let d = JSON.parse(raw),
    str = (x) => typeof x === "string",
    day = (x) => str(x) && /^\d{4}-\d\d-\d\d$/.test(x) && shift(x, 0) === x,
    base = (x) => str(x.id) && str(x.name),
    days = (x) => Array.isArray(x) && x.every(day);
  if (!(
    [d.tasks, d.projects, d.habits].every(Array.isArray) &&
    d.tasks.every(
      (x) =>
        base(x) &&
        str(x.notes) &&
        str(x.p) &&
        (x.day === "" || day(x.day)) &&
        str(x.time) &&
        (!x.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)),
    ) &&
    d.habits.every(
      (x) =>
        base(x) && Number.isInteger(x.i) && x.i >= 0 && x.i < 7 && days(x.log),
    ) &&
    d.projects.every(
      (x) => base(x) && Number.isInteger(x.c) && x.c >= 0 && x.c < 6,
    ) &&
    days(d.sessions) &&
    Number.isInteger(d.minutes) &&
    d.minutes >= 1 &&
    d.minutes <= 120 &&
    Number.isInteger(d.left) &&
    d.left > 0 &&
    d.left <= 7200 &&
    Number.isSafeInteger(d.end)
  ))
    throw Error("Invalid backup");
  const validTime = (x) => !x || /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
  const optionalString = (x) => x === undefined || str(x);
  if (
    ![0, 1, 6].includes(d.start ?? 1) ||
    ![0.9, 1, 1.15, 1.3].includes(d.scale ?? 1) ||
    ![...(d.checkTimes || []), d.morning, d.evening].every(validTime) ||
    (d.checkTimes != null && !Array.isArray(d.checkTimes)) ||
    ![d.tickFile, d.fanfareFile].every(
      (x) => x == null || (typeof x === "string" && x.startsWith("file://")),
    ) ||
    (d.alarmOptions != null && typeof d.alarmOptions !== "object") ||
    !validTime(d.wake) ||
    !validTime(d.bed) ||
    d.end < 0 ||
    !d.tasks.every(
      (t) =>
        (!t.subs ||
          (Array.isArray(t.subs) && t.subs.every((s) => str(s.name)))) &&
        (!t.repeat ||
          (Number.isInteger(t.repeat) && t.repeat > 0 && t.repeat < 10000)) &&
        (!t.until || day(t.until)),
    ) ||
    !d.habits.every(
      (h) =>
        (!h.created || day(h.created)) &&
        (!h.skips || days(h.skips)) &&
        (!h.journal || Object.values(h.journal).every(str)) &&
        (!h.values || Object.values(h.values).every(Number.isFinite)) &&
        validTime(h.time) &&
        (!h.reminders ||
          (Array.isArray(h.reminders) &&
            h.reminders.every((r) => r.time && validTime(r.time)))) &&
        optionalString(h.category) &&
        optionalString(h.description) &&
        optionalString(h.unit) &&
        optionalString(h.emoji) &&
        (!h.goal || Number.isFinite(h.goal)) &&
        (!h.weekly ||
          (Number.isInteger(h.weekly) && h.weekly >= 1 && h.weekly <= 7)),
    )
  )
    throw Error("Unsupported planner values");
  return d;
}
module.exports = {
  locale: (x) => {
    language = x;
  },
  pad,
  date,
  shift,
  uid,
  fmt,
  clock,
  left,
  streak,
  order,
  seed,
  parse,
};
