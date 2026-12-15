import { useEffect } from "react";
import { AppState } from "react-native";

function usePlannerClock({ tick, db, day, lastDay, setDay, today }) {
  useEffect(() => {
    let id = setInterval(() => tick(Date.now()), db.end ? 500 : 30000),
      sub = AppState.addEventListener("change", () => tick(Date.now()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [db.end]);
  useEffect(() => {
    if (day === lastDay.current) setDay(today);
    lastDay.current = today;
  }, [today]);
}
export { usePlannerClock };
