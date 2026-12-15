import { order } from "../../domain/model";
import { startWeek } from "../../domain/logic";
import { priority, rank } from "./selectors";

function selectDay({ listTasks, day, start }) {
  const daily = listTasks.filter((t) => t.day === day).sort(order),
    todo = daily.filter((t) => !t.done),
    done = daily.filter((t) => t.done),
    next = todo.find((t) => t.star) || todo[0],
    week = startWeek(day, start);
  return { daily, todo, done, next, week };
}
function selectPlan({ listTasks, db, filter, q, today }) {
  const project = db.projects.find((p) => p.id === filter);
  const planned = listTasks
    .filter((t) =>
      q.trim()
        ? (
            t.name +
            " " +
            t.notes +
            " " +
            (db.projects.find((p) => p.id === t.p)?.name || "")
          )
            .toLowerCase()
            .includes(q.trim().toLowerCase())
        : filter === "Completed"
          ? t.done
          : filter === "Upcoming"
            ? t.day > today && !t.done
            : filter === "Overdue"
              ? t.day && t.day < today && !t.done
              : filter === "Inbox"
                ? !t.day && !t.done
                : filter === "Priority"
                  ? priority(t) !== "None" && !t.done
                  : filter === "All" || t.p === filter,
    )
    .sort((a, b) =>
      filter === "All"
        ? db.manual
          ? 0
          : rank(b) - rank(a)
        : a.day.localeCompare(b.day) || order(a, b),
    );
  return { project, planned };
}
export { selectDay, selectPlan };
