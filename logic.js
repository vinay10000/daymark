const { shift, date, uid, pad } = require("./model");
const minutes = (t) => Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
const timeOf = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
const startWeek = (d, start = 1) =>
  shift(d, -((new Date(d + "T12:00").getDay() - start + 7) % 7));
const habitValue = (h, d) =>
  h.values?.[d] ?? (h.log.includes(d) ? Number(h.goal || 1) : 0);
function recordHabit(h, d, value, note = "", skip = false) {
  let goal = Number(h.goal || 1);
  const hit = !skip && (h.type === "Quit" ? value === 1 : value >= goal);
  return {
    ...h,
    created: [d, h.created || d, ...h.log].sort()[0],
    sample: false,
    log: [...h.log.filter((x) => x !== d), ...(hit ? [d] : [])],
    values: { ...h.values, [d]: skip ? 0 : value },
    journal: { ...h.journal, [d]: note },
    skips: [...(h.skips || []).filter((x) => x !== d), ...(skip ? [d] : [])],
  };
}
function stats(h, today, start = 1) {
  const log = new Set(h.log),
    skips = new Set(h.skips),
    begin = h.created || [...h.log, today].sort()[0],
    weekly = Number(h.weekly || 7);
  let chain = 0,
    longest = 0,
    total = 0,
    n = 0,
    wins = 0,
    week = 0,
    days = Array(7).fill(0),
    byWeek = {},
    key = startWeek(today, start);
  const beginN = new Date(begin + "T12:00"),
    end = new Date(today + "T12:00");
  for (let d = new Date(beginN); d <= end; d.setDate(d.getDate() + 1)) {
    let s = date(d),
      w = startWeek(s, start),
      hit = log.has(s);
    if (skips.has(s)) continue;
    n++;
    total += Math.max(0, Number(habitValue(h, s)));
    if (hit) {
      chain++;
      wins++;
      days[d.getDay()]++;
      byWeek[w] = (byWeek[w] || 0) + 1;
      if (w === key) week++;
    } else if (s !== today || (h.type === "Quit" && h.values?.[s] === -1))
      chain = 0;
    longest = Math.max(chain, longest);
  }
  if (weekly < 7) {
    chain = 0;
    longest = 0;
    for (let w = startWeek(begin, start); w <= key; w = shift(w, 7)) {
      if ((byWeek[w] || 0) >= weekly) chain++;
      else if (w !== key) chain = 0;
      longest = Math.max(chain, longest);
    }
  }
  return {
    total,
    chain,
    longest,
    wins,
    week,
    best: wins
      ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
          days.indexOf(Math.max(...days))
        ]
      : "—",
    rate: n ? Math.round((wins / n) * 100) : 0,
  };
}
function nextDate(t) {
  const offset = t.cadence === "Monthly" ? 1 : t.cadence === "Yearly" ? 12 : 0;
  if (!offset) return shift(t.day, Number(t.repeat));
  const d = new Date(t.day + "T12:00"),
    anchor = t.anchorDay || d.getDate();
  d.setMonth(d.getMonth() + offset, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(last, anchor));
  return date(d);
}
function finish(tasks, t, o) {
  let done = o.done,
    items = tasks.map((x) =>
      x.id === t.id
        ? {
            ...x,
            ...o,
            ...(done
              ? { subs: (x.subs || []).map((s) => ({ ...s, done: true })) }
              : {}),
          }
        : x,
    );
  if (done && !t.done && t.repeat && t.day) {
    let day = nextDate(t),
      series = t.series || t.id;
    if (
      (!t.until || day <= t.until) &&
      !tasks.some((x) => x.series === series && x.day === day)
    )
      items.push({
        ...t,
        id: uid(),
        series,
        anchorDay: t.anchorDay || Number(t.day.slice(-2)),
        day,
        done: false,
        subs: (t.subs || []).map((x) => ({ ...x, done: false })),
      });
  }
  return items;
}
function gaps(blocks, from, to) {
  let cursor = from,
    out = [];
  for (let b of [...blocks].sort((a, b) => a.at - b.at)) {
    if (b.at >= to) break;
    if (b.at > cursor)
      out.push({ at: cursor, duration: b.at - cursor, gap: true });
    cursor = Math.max(cursor, b.at + b.duration);
  }
  if (cursor < to) out.push({ at: cursor, duration: to - cursor, gap: true });
  return out;
}
function move(arr, id, offset) {
  let idx = arr.findIndex((x) => x.id === id),
    a = [...arr];
  if (idx < 0) return arr;
  let [v] = a.splice(idx, 1);
  a.splice(Math.max(0, idx + offset), 0, v);
  return a;
}
module.exports = {
  nextDate,
  recordHabit,
  stats,
  startWeek,
  finish,
  minutes,
  timeOf,
  gaps,
  move,
  habitValue,
};
