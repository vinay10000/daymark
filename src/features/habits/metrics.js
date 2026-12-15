import { habitValue, startWeek, stats } from "../../domain/logic";
import { shift } from "../../domain/model";

const numeric = (h) => h.type === "Measure" || h.type === "Time";
const weekValues = (h, d, start) =>
  Array.from({ length: 7 }, (_, i) =>
    Math.max(0, habitValue(h, shift(startWeek(d, start), i))),
  );
const sum = (values) => +values.reduce((a, v) => a + v, 0).toFixed(3);
const weekSummary = (h, d, start) =>
  numeric(h)
    ? sum(weekValues(h, d, start)) + " " + (h.unit || "units")
    : stats(h, d, start).week + "/" + (h.weekly || 7) + " days";

export { numeric, weekSummary, weekValues, sum };
