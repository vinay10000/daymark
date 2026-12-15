import { useEffect } from "react";

function useRollover({ db, today, patch }) {
  useEffect(() => {
    if (
      db.roll &&
      db.tasks.some(
        (t) => t.slot !== "Note" && !t.done && t.day && t.day < today,
      )
    )
      patch({
        tasks: db.tasks.map((t) =>
          t.slot !== "Note" && !t.done && t.day && t.day < today
            ? { ...t, day: today }
            : t,
        ),
      });
  }, [db.roll, today]);
}
export { useRollover };
