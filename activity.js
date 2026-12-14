const { date, shift, fmt, uid, order } = require("./model");
const {
  stats,
  startWeek,
  habitValue,
  recordHabit,
  finish,
} = require("./logic");
const medals = (weekly) =>
  weekly
    ? [1, 2, 4, 8, 12, 26, 52, 104]
    : [1, 3, 7, 14, 30, 60, 90, 180, 365, 730];
function award(old, h, today, start) {
  const weekly = (h.weekly || 7) < 7,
    unit = weekly ? "week" : "day";
  const before = stats(old, today, start),
    after = stats(h, today, start);
  const hit = medals(weekly)
    .filter((n) => n > before.longest && n <= after.longest)
    .at(-1);
  const id = unit + hit;
  if (!hit || h.badges?.includes(id)) return { habit: h };
  return {
    habit: { ...h, badges: [...(h.badges || []), id] },
    prize: { name: h.name, hit, unit },
  };
}
function report(habits, today, start = 1) {
  const first = shift(today, -364),
    from = startWeek(first, start),
    month = today.slice(0, 7) + "-01";
  const prevEnd = shift(month, -1),
    prev = prevEnd.slice(0, 7) + "-01",
    cutoff = shift(prev, Number(today.slice(-2)) - 1);
  const rows = habits.map((h) => ({
    h,
    begin: [
      h.created || today,
      ...h.log,
      ...Object.keys(h.values || {}),
    ].sort()[0],
    hits: new Set(h.log),
    skips: new Set(h.skips),
  }));
  function daily(d) {
    let n = 0,
      done = 0,
      score = 0;
    for (const { h, begin, hits, skips } of rows) {
      if (begin > d || skips.has(d)) continue;
      n++;
      if (hits.has(d)) {
        done++;
        score++;
      } else
        score += Math.max(
          0,
          Math.min(0.99, Number(h.values?.[d] || 0) / (Number(h.goal) || 1)),
        );
    }
    return { d, done, n, level: n ? Math.ceil((4 * score) / n) : 0 };
  }
  let columns = [],
    days = [];
  for (let w = from; w <= today; w = shift(w, 7)) {
    let cells = Array.from({ length: 7 }, (_, i) => {
      let d = shift(w, i);
      if (d < first || d > today) return null;
      let cell = daily(d);
      days.push(cell);
      return cell;
    });
    columns.push({
      w,
      cells,
      label: cells.some((x) => x?.d.endsWith("-01"))
        ? fmt(cells.find((x) => x?.d.endsWith("-01")).d, { month: "short" })
        : "",
    });
  }
  function summary(a, b) {
    let period = days.filter((x) => x.d >= a && x.d <= b),
      n = period.reduce((x, y) => x + y.n, 0),
      done = period.reduce((x, y) => x + y.done, 0);
    return { done, n, rate: n ? Math.round((100 * done) / n) : null };
  }
  const same = Math.min(Number(today.slice(-2)), Number(prevEnd.slice(-2))) - 1;
  return {
    first,
    columns,
    active: days.filter((x) => x.done).length,
    year: summary(first, today),
    now: summary(month, shift(month, same)),
    previous: summary(prev, shift(prev, same)),
    through: same + 1,
    peak: days.reduce((a, b) => (b.done >= a.done ? b : a)),
    records: habits.map((h) => ({ h, ...stats(h, today, start) })),
  };
}
function widgetData(db, day, hidden) {
  if (hidden)
    return JSON.stringify({ day, hidden: true, plan: [], habits: [] });
  const { minutes, timeOf } = require("./logic");
  const plan = db.tasks
    .filter((t) => t.day === day && t.slot !== "Note")
    .sort(order)
    .map((t) => ({
      id: t.id,
      name: t.name,
      time: t.time || "",
      duration: Number(t.duration) || 30,
      title: t.time
        ? t.time +
          " – " +
          timeOf((minutes(t.time) + Number(t.duration || 30)) % 1440) +
          "  ·  " +
          (t.duration || 30) +
          "m\n" +
          t.name
        : t.name,
      done: !!t.done,
    }));
  const first = startWeek(day, db.start);
  const habits = db.habits
    .filter((h) => !h.archived)
    .map((h) => {
      const current = stats(h, day, db.start);
      // A launcher tap must show the same streak as the next app refresh.
      // A missed yesterday can still be inside yesterday's grace period.
      const simulate = (value) =>
        stats(recordHabit(h, day, value), day, db.start).chain;
      const on = h.log.includes(day)
        ? current.chain
        : simulate(Number(h.goal) || 1);
      const off =
        h.log.includes(day) || h.skips?.includes(day) || h.values?.[day] === -1
          ? simulate(0)
          : current.chain;
      return {
        id: h.id,
        streakOn: on,
        streakOff: off,
        weekdays: Array.from({ length: 7 }, (_, i) =>
          fmt(shift(first, i), { weekday: "narrow" }),
        ),
        title: h.name,
        color: h.color ?? h.i ?? 0,
        streak: current.chain,
        previous: off,
        weekly: h.weekly || 7,
        index: Array.from({ length: 7 }, (_, i) => shift(first, i)).indexOf(
          day,
        ),
        dates: Array.from({ length: 7 }, (_, i) => shift(first, i).slice(-2)),
        week: Array.from({ length: 7 }, (_, i) =>
          Math.max(0, habitValue(h, shift(first, i))),
        ),
        cells: Array.from({ length: 126 }, (_, i) =>
          h.log.includes(shift(first, i - 119)) ? 1 : 0,
        ),
        done: h.log.includes(day),
        value: habitValue(h, day),
        goal: Number(h.goal) || 1,
        unit: h.unit || "",
        type: h.type || "Check",
        running: !!h.running,
        days: Array.from({ length: 7 }, (_, i) =>
          h.log.includes(shift(day, i - 6)) ? "●" : "○",
        ).join(" "),
      };
    });
  return JSON.stringify({ day, plan, habits });
}
function applyWidget(db, events, today) {
  let next = db,
    prize;
  for (const e of events) {
    if (e.seq <= (next.widgetSeq || 0)) continue;
    next = { ...next, widgetSeq: e.seq, rev: uid() };
    if (e.kind === "plan") {
      let t = next.tasks.find((x) => x.id === e.id && x.day === e.day);
      if (t && !!t.done !== e.done)
        next.tasks = finish(next.tasks, t, { done: e.done });
    } else {
      next.habits = next.habits.map((h) => {
        if (h.id !== e.id || h.running) return h;
        const r = award(
          h,
          recordHabit(h, e.day, e.value, h.journal?.[e.day] || ""),
          today,
          db.start,
        );
        if (r.prize) prize = r.prize;
        return r.habit;
      });
    }
  }
  return { next, prize };
}
module.exports = { report, award, medals, widgetData, applyWidget };
