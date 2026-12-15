import * as SecureStore from "expo-secure-store";
import { useRef, useEffect } from "react";
import { widget } from "../services/widget";
import { applyWidget } from "../domain/activity";
import { date } from "../domain/model";
import { AppState } from "react-native";
import { schedule } from "../services/alerts";

function useWidgetEvents({
  db,
  locked,
  setDB,
  setUndo,
  celebrate,
  setWidgetError,
}) {
  const current = useRef(db);
  current.current = db;
  useEffect(() => {
    // Retire saved endpoint credentials without contacting the old server.
    SecureStore.deleteItemAsync?.("daymark.cloud")?.catch(() => {});
  }, []);
  useEffect(() => {
    if (!widget || locked !== false) return;
    function pull() {
      try {
        const events = JSON.parse(widget.pending());
        if (
          !events.length ||
          events.at(-1).seq <= (current.current.widgetSeq || 0)
        )
          return;
        const result = applyWidget(current.current, events, date());
        if (result.next !== current.current) {
          current.current = result.next;
          setDB(result.next);
          setUndo(null);
          if (result.prize) celebrate(result.prize);
        }
      } catch {
        setWidgetError(true);
      }
    }
    pull();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") {
        pull();
        schedule(current.current).catch(() => {});
      }
    });
    const id = setInterval(() => {
      if (AppState.currentState === "active") pull();
    }, 1200);
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [locked]);
}
export { useWidgetEvents };
