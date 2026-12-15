import { useEffect } from "react";
import { date, left } from "../../domain/model";
import { touch, ask } from "../../services/feedback";
import { Alert } from "react-native";

function useFocusTimer({ db, remaining, patch, setImmersive, tick, navigate }) {
  useEffect(() => {
    if (db.end && remaining === 0) {
      patch({
        sessions: [...db.sessions, date(new Date(db.end))],
        end: 0,
        left: db.minutes * 60,
      });
      touch();
      setImmersive(false);
      Alert.alert("Session complete", "Time for a break.");
    }
  }, [remaining, db.end]);
  const focus = (t) => {
    const start = () => {
      tick(Date.now());
      patch({
        target: t.id,
        end: Date.now() + db.minutes * 60000,
        left: db.minutes * 60,
      });
      navigate("Focus");
      setImmersive(true);
    };
    if (db.end || db.left < db.minutes * 60) {
      if (t.id === db.target) {
        navigate("Focus");
        setImmersive(true);
        return;
      }
      ask("Replace the current session?", start, "Start new");
    } else start();
  };
  const reset = (minutes = db.minutes) =>
    patch({ minutes, left: minutes * 60, end: 0 });
  const toggleTimer = () => {
    const n = Date.now();
    tick(n);
    touch();
    if (db.end) {
      if (left(db, n)) patch({ left: left(db, n), end: 0 });
    } else {
      patch({ end: n + db.left * 1000 });
      setImmersive(true);
    }
  };
  return { focus, reset, toggleTimer };
}
export { useFocusTimer };
