import { useEffect } from "react";
import { schedule } from "../services/alerts";
import { Alert } from "react-native";

function useReminders({ db, patch, today }) {
  useEffect(() => {
    schedule(db).catch(() => {
      if (db.alerts) {
        patch({ alerts: false });
        Alert.alert("Reminders unavailable", "Check notification permissions.");
      }
    });
  }, [db, today]);
}
export { useReminders };
