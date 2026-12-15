import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { storageKey, pinKey } from "../services/storageKeys";
import { widget } from "../services/widget";
import { widgetData } from "../domain/activity";

function usePersistence({ db, fail, today, dark, setWidgetError, locked }) {
  useEffect(() => {
    let active = true;
    AsyncStorage.setItem(storageKey, JSON.stringify(db))
      .then(async () => {
        if (!active) return;
        fail(false);
        if (widget)
          try {
            const pin = await SecureStore.getItemAsync(pinKey);
            if (!active) return;
            await widget.publish(
              widgetData(db, today, !!pin),
              dark,
              db.widgetSeq || 0,
            );
            setWidgetError(false);
          } catch {
            setWidgetError(true);
          }
      })
      .catch(() => fail(true));
    return () => {
      active = false;
    };
  }, [db, dark, today, locked]);
}
export { usePersistence };
